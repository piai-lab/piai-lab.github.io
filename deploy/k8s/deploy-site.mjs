// Build and deploy docs/ to Guangzhou K8s (namespace: hy, deployment: ymy-piailab-site)
// and sync the local static hot-standby fallback on public gateway 10.31.0.1.
// Credentials are read dynamically from the cluster secret `regcred` or env vars — never stored in git.
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const docsDir = path.join(root, 'docs');
if (!fs.existsSync(path.join(docsDir, 'index.html'))) {
  throw new Error('docs/index.html not found. Run `pnpm build:site` first.');
}

const buildHost = process.env.PIAILAB_BUILD_HOST || 'omnimind-web-deploy';
const gatewayHost = process.env.PIAILAB_GATEWAY_HOST || 'root@10.31.0.1';
const registry = process.env.PIAILAB_REGISTRY || '10.16.4.31:30010';
const repo = `${registry}/piailab/piailab-site`;

const gitSha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
// The tag prefix follows the site version: the N in build-N.mjs of package.json's build:site script (one source of truth).
const siteVersion = /build-(\d+)\.mjs/.exec(JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).scripts?.['build:site'] ?? '')?.[1];
if (!siteVersion) throw new Error('Cannot read the site version from the build:site script in package.json (expected build-<N>.mjs)');
const tag = `v${siteVersion}-${stamp}-${gitSha}`;
const imageTagged = `${repo}:${tag}`;
const imageLatest = `${repo}:latest`;

// Read Harbor push credentials from cluster regcred if HARBOR_USER / HARBOR_PASS not set
let harborUser = process.env.HARBOR_USER;
let harborPass = process.env.HARBOR_PASS;
if (!harborUser || !harborPass) {
  const b64 = execFileSync('kubectl', ['-n', 'hy', 'get', 'secret', 'regcred', '-o', 'jsonpath={.data.\\.dockerconfigjson}'], {encoding: 'utf8'}).trim();
  const cfg = JSON.parse(Buffer.from(b64, 'base64').toString('utf8'));
  const entry = Object.values(cfg.auths || {})[0];
  if (!entry?.username || !entry?.password) throw new Error('Unable to resolve Harbor credentials from secret hy/regcred');
  harborUser = entry.username;
  harborPass = entry.password;
}

// Use a workspace-relative filename (no Windows drive colon `C:`) so Windows OpenSSH scp/tar never mistake `C:` for a remote host.
const relTar = `.piailab-site-${stamp}.tar.gz`;
const tmpTar = path.join(root, relTar);
try {
  execFileSync('tar', ['-czf', relTar, 'docs', 'deploy/k8s/Dockerfile', 'deploy/k8s/nginx.conf'], {cwd: root, stdio: 'inherit'});

  console.log(`[1/4] Uploading build context to ${buildHost} and pushing ${imageTagged}...`);
  const remoteBuildDir = `/tmp/piailab-site-build-${stamp}`;
  execFileSync('ssh', ['-o', 'BatchMode=yes', buildHost, `mkdir -p ${remoteBuildDir}`], {stdio: 'inherit'});
  execFileSync('scp', ['-q', relTar, `${buildHost}:${remoteBuildDir}/ctx.tar.gz`], {cwd: root, stdio: 'inherit'});

  // The credentials travel inside the script on stdin, never in the remote command line (other users of the build host can read process lists).
  const shq = (v) => `'${v.replace(/'/g, "'\\''")}'`;
  const remoteScript = [
    'set -euo pipefail',
    `HARBOR_USER=${shq(harborUser)}`,
    `HARBOR_PASS=${shq(harborPass)}`,
    `cd ${remoteBuildDir}`,
    'tar -xzf ctx.tar.gz',
    `printf '%s' "$HARBOR_PASS" | docker login ${registry} -u "$HARBOR_USER" --password-stdin >/dev/null`,
    `docker build -f deploy/k8s/Dockerfile -t ${imageTagged} -t ${imageLatest} .`,
    `docker push ${imageTagged}`,
    `docker push ${imageLatest}`,
    `rm -rf ${remoteBuildDir}`,
  ].join('\n');
  const res = spawnSync('ssh', ['-o', 'BatchMode=yes', buildHost, 'bash -s'], {
    input: remoteScript,
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  if (res.status !== 0) throw new Error(`Remote docker build/push failed with code ${res.status}`);

  console.log(`[2/4] Applying K8s manifest and rolling out ${imageTagged} in namespace hy...`);
  execFileSync('kubectl', ['apply', '-f', path.join(root, 'deploy/k8s/k8s-manifest.yaml')], {stdio: 'inherit'});
  execFileSync('kubectl', ['-n', 'hy', 'set', 'image', 'deployment/ymy-piailab-site', `web=${imageTagged}`], {stdio: 'inherit'});
  execFileSync('kubectl', ['-n', 'hy', 'rollout', 'status', 'deployment/ymy-piailab-site', '--timeout=120s'], {stdio: 'inherit'});

  console.log(`[3/4] Syncing static hot-standby fallback to ${gatewayHost}:/opt/nginx/webroot/html/_piailab_fallback...`);
  const remoteStage = `/opt/nginx/webroot/html/_piailab_fallback_next_${stamp}`;
  execFileSync('ssh', ['-o', 'BatchMode=yes', gatewayHost, `mkdir -p ${remoteStage}`], {stdio: 'inherit'});
  execFileSync('scp', ['-q', relTar, `${gatewayHost}:${remoteStage}/ctx.tar.gz`], {cwd: root, stdio: 'inherit'});
  execFileSync('ssh', ['-o', 'BatchMode=yes', gatewayHost, [
    'set -euo pipefail',
    `tar --warning=no-timestamp -xzf ${remoteStage}/ctx.tar.gz -C ${remoteStage} --strip-components=1 docs`,
    `rm -f ${remoteStage}/ctx.tar.gz`,
    'chmod -R a+rX ' + remoteStage,
    `rm -rf /opt/nginx/webroot/html/_piailab_fallback_prev`,
    `if [ -d /opt/nginx/webroot/html/_piailab_fallback ]; then mv /opt/nginx/webroot/html/_piailab_fallback /opt/nginx/webroot/html/_piailab_fallback_prev; fi`,
    `mv ${remoteStage} /opt/nginx/webroot/html/_piailab_fallback`,
    `rm -rf /opt/nginx/webroot/html/_piailab_fallback_prev`,
  ].join(' && ')], {stdio: 'inherit'});

  console.log(`[4/4] Verifying K8s pods across nodes...`);
  execFileSync('kubectl', ['-n', 'hy', 'get', 'pods', '-l', 'app=ymy-piailab-site', '-o', 'wide'], {stdio: 'inherit'});
  console.log(`Deployed successfully: ${imageTagged}`);
} finally {
  fs.rmSync(tmpTar, {force: true});
}
