# πAI Lab 国内高可用专线部署（广州 K8s + 10.31.0.1 网关）

本目录维护 `piailab.cn` 的国内专线直出部署配置（零额外云费用方案 A）。所有配置均消费仓库唯一构建产物 `docs/`（与 GitHub Pages / Vercel 共用同一份静态源，无第二套前端构建）。

## 架构与三层防挂机制

1. **第一层：广州 K8s 跨物理节点多副本（主服务）**
   - 命名空间：`hy`，工作负载：`Deployment/ymy-piailab-site`（3 副本，`NodePort: 30805`）。
   - 调度约束：自动避开控制面与 GPU 节点，通过 `topologySpreadConstraints` + `podAntiAffinity` 将 3 个副本分散在 `10.16.4.31..35` 不同物理宿主机上；配置 `PodDisruptionBudget (minAvailable: 2)` 与优雅退出 `preStop`。
   - 静态产物直接打入不可变镜像 `10.16.4.31:30010/piailab/piailab-site`，不依赖外部存储卷。

2. **第二层：雷池 WAF 前置 + 公网网关五节点轮询 + 本地磁盘静态热备（集群级兜底）**
   - 公网入口：`183.6.47.156` → 雷池 SafeLine WAF（管理台 `https://10.16.4.173`，转发源 `10.16.0.88`，终止外层 HTTP/2 TLS）→ `10.31.0.1`（容器 `piailab-nginx`，配置在 `/opt/piailab-nginx/conf.d/`）。
   - 正常流量通过 `upstream k8s_piailab_site` 轮询 5 台 K8s 节点（`10.16.0.31..35:30805`），单节点异常秒级自动摘除。
   - 同时在 `10.31.0.1:/opt/piailab-nginx/html/_piailab_fallback` 同步一份完整静态副本；配置 `proxy_intercept_errors on` + `@piailab_local_fallback`，即便整个 K8s 集群停机维护，网关仍直接从本地磁盘零中断响应全站。

3. **第三层：跨机房异构热备（机房/光纤级兜底）**
   - `main` 分支自动同步 GitHub Pages（`piai-lab.github.io`）与 Vercel（`216.198.79.1`）。
   - 阿里云 DNS 配置 `境外 -> 216.198.79.1` 服务海外访客并保持 Vercel 证书自动续期，`默认 -> 183.6.47.156` 服务国内直连。

## 日常更新与发布流程

1. **生成静态产物**：
   ```sh
   pnpm build:site
   ```
   由 `artifacts/ui-prototypes/build-32.mjs` 把 `version-32/` 的五个页面生成为 `docs/index.html`、`docs/{work,news,blog,team}/index.html`，`docs/assets/` 由构建器独占（内容哈希命名，每次整夹重写）；`docs/` 里手放的 `brand/`、`news/`、`team/`、`products/`、`vision/` 等原样保留。构建器的自检不通过时不会写出任何文件。
2. **发布至广州 K8s 与 `10.31.0.1` 网关热备**：
   ```sh
   pnpm deploy:k8s
   ```
   `deploy-site.mjs` 会自动从集群 `hy/regcred` 读取镜像仓库凭据，通过内网构建节点推送镜像、触发 K8s 3 副本零停机滚动更新，并原子替换 `10.31.0.1:/opt/piailab-nginx/html/_piailab_fallback` 磁盘热备目录。
   镜像里的 `nginx.conf` 约定：`/assets/` 一律 `immutable`（文件名带内容哈希）；HTML 页面 `no-cache`，每次访问都向服务器确认（页面引用的哈希文件会随每次发布整体替换）；目录页不带斜杠时返回相对地址的 301（`absolute_redirect off`），否则 nginx 会按自己的 8080 端口拼出 `http://piailab.cn:8080/...`。
3. **同步 Vercel 与 GitHub Pages**：
   将更新后的源码与 `docs/` 提交至特性分支，创建 PR 并 squash 合并入 `main`，GitHub Actions 与 Vercel 即自动完成同步发布。

## 现网 DNS 与 HTTPS 证书维护说明

1. **阿里云云解析 DNS 现行路由**：
   - `@`（`A` 记录，`默认` 线路）→ `183.6.47.156`（广州电信千兆专线，承载国内主流量）
   - `@`（`A` 记录，`境外` 线路）→ `216.198.79.1`（Vercel 全球边缘节点，承载海外流量并保持 Vercel 侧证书自动续期；广州线路维护时可将 `默认` 临时切至该 IP 兜底）
   - `*`（`A` 记录，`默认` 线路）→ `183.6.47.156`（承载 `ai4snews`、`omnimind`、`omnischolar`、`omniknowledge`、`euler` 等各子域名）
   - `www`（`CNAME` 记录，`默认` 线路）→ `f58ff39f36a8c1e4.vercel-dns-017.com`（由 Vercel 自动托管证书与响应）

2. **雷池 WAF 与 `10.31.0.1` 证书续期（当前有效期至 `2027-02-28`）**：
   - 外层 TLS 由雷池 SafeLine WAF（`https://10.16.4.173` → `网站防护` → `防护站点管理` → `Nginx服务器https`）终止，当前挂载的证书对应 `10.31.0.1:/opt/nginx/certs/live/wisdomeyes.cn/{fullchain.pem,privkey.pem}`（包含 `piailab.cn` 及全部 31 个 `*.piailab.cn` / `*.wisdomeyes.cn` 子域名）。
   - 到期前续签时：因 `@` 的 `境外` 线路指向 Vercel 且外层 80 端口由 WAF 托管，裸域名 `piailab.cn` 在 `10.31.0.1` 续签需使用 Let's Encrypt `DNS-01`（`_acme-challenge.piailab.cn` TXT 验证），续签生成新 `fullchain.pem` 与 `privkey.pem` 后同步上传至雷池 WAF `https://10.16.4.173` 的 `Nginx服务器https` 站点证书配置即可（保留旧证书在下拉框内可随时一键回退）。
