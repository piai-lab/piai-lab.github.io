# πAI Lab 国内高可用专线部署（广州 K8s + 10.31.0.1 网关）

本目录维护 `piailab.cn` 的国内专线直出部署配置（零额外云费用方案 A）。所有配置均消费仓库唯一构建产物 `docs/`（与 GitHub Pages / Vercel 共用同一份静态源，无第二套前端构建）。

## 架构与三层防挂机制

1. **第一层：广州 K8s 跨物理节点多副本（主服务）**
   - 命名空间：`hy`，工作负载：`Deployment/ymy-piailab-site`（3 副本，`NodePort: 30805`）。
   - 调度约束：自动避开控制面与 GPU 节点，通过 `topologySpreadConstraints` + `podAntiAffinity` 将 3 个副本分散在 `10.16.4.31..35` 不同物理宿主机上；配置 `PodDisruptionBudget (minAvailable: 2)` 与优雅退出 `preStop`。
   - 静态产物直接打入不可变镜像 `10.16.4.31:30010/piailab/piailab-site`，不依赖外部存储卷。

2. **第二层：雷池 WAF 前置 + 公网网关五节点轮询 + 本地磁盘静态热备（集群级兜底）**
   - 公网入口：`183.6.47.156` → 雷池 SafeLine WAF（管理台 `https://10.16.4.173`，转发源 `10.16.0.88`，终止外层 HTTP/2 TLS）→ `10.31.0.1`（容器 `nginx-proxy`）。
   - 正常流量通过 `upstream k8s_piailab_site` 轮询 5 台 K8s 节点（`10.16.0.31..35:30805`），单节点异常秒级自动摘除。
   - 同时在 `10.31.0.1:/opt/nginx/webroot/html/_piailab_fallback` 同步一份完整静态副本；配置 `proxy_intercept_errors on` + `@piailab_local_fallback`，即便整个 K8s 集群停机维护，网关仍直接从本地磁盘零中断响应全站。

3. **第三层：跨机房异构热备（机房/光纤级兜底）**
   - `main` 分支自动同步 GitHub Pages（`piai-lab.github.io`）与 Vercel（`216.198.79.1`）。
   - 阿里云 DNS 配置 `境外 -> 216.198.79.1` 服务海外访客并保持 Vercel 证书自动续期，`默认 -> 183.6.47.156` 服务国内直连。

## 日常一键发布

```sh
pnpm build:site
pnpm deploy:k8s
```

`deploy-site.mjs` 会自动从集群 `hy/regcred` 读取镜像仓库凭据，完成镜像构建推送、K8s 零停机滚动更新及 `10.31.0.1` 本地热备目录原子替换。

## 首次切流与 HTTPS 证书签发步骤

1. **阿里云云解析 DNS 切换解析**：
   - 将第 3 行 `www`（`CNAME`）切换为「暂停」（使其自动命中第 2 行已启用的泛解析 `* -> 183.6.47.156`）。
   - 将第 4 行 `@`（`A` 记录，默认线路）记录值从 `216.198.79.1` 修改为 `183.6.47.156`（TTL 保持 `10分钟` 或调整为免费最低档）。
   - **注意**：`10.31.0.1` 上的 `certbot` 每日自动续期使用 Let's Encrypt `HTTP-01`（验证节点位于欧美境外）。保持 `默认` 线路直接解析至 `183.6.47.156`（与泛解析 `*` 一致），可使 `0 2 * * *` 自动续期永久免维护；若单独将 `境外` 解析请求来源分流至 Vercel，则需改用阿里云 DNS API 的 `DNS-01` 插件续签证书。
2. **扩签 `piailab.cn` 根域名证书**（DNS 生效后在 `root@10.31.0.1` 执行一次）：
   ```sh
   bash /opt/nginx/issue-root-cert.sh
   ```
   后续每天凌晨 2 点由主机现有 `crontab` 自动检查续签并热重载 `nginx-proxy`。
