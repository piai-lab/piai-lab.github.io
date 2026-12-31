# πAI Lab 设计交接

## 目标与边界

2026-10-30 用户明确要求全站深化（文案、视觉、动效、移动端），并先交付完整可操作原型。第 23 版在 2026-10-30 被用户明确否决（“差远了”），退出候选与上线队列，仅保留历史。第 24 版的中央叠字首屏与交错研究布局也被用户否决（“布局还不如之前的”），退出候选与上线队列。用户现已明确选择“线上原版：左文右周天，研究区依次展开”。2026-10-31 用户回复“OK 提交和重新部署吧”，已批准 v25 并授权提交、PR 合并与重新部署。v25 沿用 v22 整体布局，深化材质/动效/主题连续性；v23/v24 的否决保持有效。稳定偏好、已否决方向和产品事实只见 [AGENTS.md](AGENTS.md)。2026-10-12 用户要求把本分支效果部署到 piai-lab.github.io 与 piailab.cn，因此 PR #7 合并入 main 上线；之后的改动仍按“分支 → PR → 合并即发布”处理。原 `zaoqu-liu.github.io` 仓库与线上个人站不改。

## 当前事实

- 2026-12-31「一览 / View」（`/view/`）是本站自己的一页：`version-32/view.html` 提供页头、标题区、页脚和语言切换，内容由 `SolvingLab/GlobalViewAll` 的 `/view/app.js` 画：
  - `/view/` 本身由本站发布；`/view/` 下面的脚本、地图、数据由那边的服务提供，国内由网关转发，境外与 `www` 由 `vercel.json` 转到 `globalview.piailab.cn/view/`。所以 `docs/view/` 里只能有 `index.html`。
  - `app.js` 直接用 `site.css` 的变量和 `.page-title`、`.page-lede`、`.filters`、`.filter`、`.btn` 这些类，改名或改含义时要看一眼「一览」页。
  - 那边的中文文案和国家名登记在 `tools/view-chars.txt`，加字后重跑 `tools/make-cjk-subset.mjs`。
  - GitHub Pages 备用站不能转发，「一览」只有页头和标题，没有数据。
- 2026-12-30 站内文章页重做排版（同一分支，PR #40）。创始人否了照公众号样子搬的版式（「不是说排版一定要和微信一样，你要用顶级的审美去重新排版 HTML」），三版里选 A「滚动讲述」，小样在 `artifacts/ui-prototypes/news-article-redesign/`：
  - 宽屏上图停在左边，右边文字读到哪一步，图和数字就换到哪一步；窄屏每一步自带图。写法是 `articles.js` 的 `story` 段，文件头有说明；没有过程可讲的段落用居中正文加宽图。四篇中英文都已改，正文没有删段。
  - 验证：四篇 × 中英 × 1440×900、1280×680、1024×768、390×844 用服务器 Chrome 走查，步骤对应、无溢出、无报错；切换按钮和切语言正常。
- 2026-12-30 两篇旧文也搬进站内并更新（分支 `feat/native-news-earlier`；创始人选「改好再搬」，看过后才合并发布）：
  - `/news/scaling-discovery/`：去掉「起步方向」一节，正文与配图里的细胞治疗字样一并去掉，其余照原文。
  - `/news/omniknowledge/`：标题与定位改用 12-05 的 Science-Ready 说法，规模改为 4.76 亿条题录、约 2,800 万份结构化全文，OmniMind 改为 SailX（评测处注明测试时的名字）；评测数按论文最新稿 R6：无检索依据引用率 19.70%→1.34%、14.40%→5.20%，案例三为 14 篇同行评议加 2 篇预印本；删去不成立的「全文读取次数减少」和 R6 不再写的 Token 降幅；论文 PDF 线上已撤，不再写「公开完整论文」。题图去掉旧标语，中英共用。
  - 动态里不再有任何公众号链接；`mp.weixin.qq.com` 移出外链白名单，再链会构建失败。
- 2026-12-30 动态文章改成站内网页，并更新产品名与动态（分支 `feat/native-news-articles`，PR #39 已合并；广州 K8s 已滚动，国内线路与仓库逐字节一致；网关本地热备仍因本机密钥登不上而没有同步）：
  - 新增 `/news/ecdd/` 与 `/news/ai4s-news/`，中英双语，正文、图、视频都在站内。中文正文照公众号原稿，图里的文字改成网页文字，去掉公众号的二维码与固定尾巴；英文为新译。模板 `article.html` / `article.js` / `article.css`，正文 `articles.js`，`build-32.mjs` 按篇生成页面、分享封面、结构化数据、站点地图与无脚本正文。
  - 产品改名：OmniMind → SailX（`sailx.piailab.cn`），Euler → Beember；闫明阳个人页同步。新增动态：SailX 0.5.1 发布（12-29）、OmniFigure 被 ICLR 2027 接收（12-16）；原无链接的 ECDD 一行并入新文章。
  - `tools/make-cjk-subset.mjs` 改为下载 Noto Sans SC 源字体在本机裁字（需要 `uv`）：Google Fonts 的按字取字接口在字数多时会返回整套字体，不能再用。字体现为 804 字、180 KB。
  - 验证：构建自检通过；服务器 Chrome 实测中英 × 1440/390 无横向溢出、无报错，卡片同页打开、切语言换片、视频播放、返回与筛选均正常。
- 2026-12-28 团队页姓名更正并发布（分支 `fix/team-name-tingyu-wu`，[PR #37](https://github.com/piai-lab/piai-lab.github.io/pull/37) 已合并）：「吴挺煜」改为「吴挺俣」，源文件三处（`client/src/pages/Team.tsx`、`version-32/content.js`、`discovery-data.json`），`pnpm build:site` 重新生成 `docs/`。广州 K8s 已滚动到 `v32-202612281321-c3365f1a`（3 副本分在 3 台节点），线上查到新名 1 处、旧名 0 处；这次把 12-22 以后积压的蜜蜂标志一起带上线了。部署前要指定本机的集群凭据文件（没设成默认）。**网关本地磁盘热备仍未同步**：本机密钥登不上网关主机，自 12-07 起每次发布都缺这一步，要补得由有网关权限的人跑脚本第 3 步。
- 2026-12-28 修掉部署脚本里过时的构建机别名（分支 `fix/deploy-build-host-default`）：`PIAILAB_BUILD_HOST` 默认值改成本机 SSH 配置里实际存在的那个别名，不必每次手设环境变量；`build-32.mjs` 的内部名泄漏检查同步覆盖新别名。`pnpm build:site` 自检通过，`docs/` 产物未变。
- 2026-12-28 Euler 标志换成飞着的蜜蜂（分支 `feat/beember-bee-logo`；合并即对外发布）：`version-32/assets/products/euler.svg` 换图，取自 Euler 仓库 `branding/euler-logo.svg`，去掉白底圆角板，viewBox 四边各收 26 单位，格子、尺寸和名字都不变。`pnpm build:site` 重新生成 `docs/`，除标志与 `content` 两个文件换名、五个页面换引用外没有别的变化；`sitemap.xml` 只有日期变化，已还原。广州 K8s 仍需手动 `pnpm deploy:k8s`。
- 2026-12-18 个人页动态更新（分支 `docs/omnifigure-iclr-2027`，PR #32 已 squash 合并入 `main`）：`client/public/people/zaoqu-liu/index.html` 与 `client/public/people/mingyang-yan/index.html` 的 OmniFigure 动态改为「被 ICLR 2027 接收」（2026-12-16），撤下另一篇被拒论文的投稿动态，闫明阳页论文状态改为「已接收」；重新生成中文字体子集并运行 `pnpm build:site`。广州 K8s 已滚动到 `v32-202612180419-9464021d`；网关本地磁盘热备仍因本机无密钥未同步（与 2026-12-07 一条相同）；GitHub Pages 与 Vercel 随合并自动发布。
- 2026-12-21 陈镕浩个人页更新（分支 `docs/ronghao-chen-profile-sync`，待 PR 合并）：`client/public/people/ronghao-chen/index.html` 的 Google Scholar 指标改为被引 851、H 指数 16（2026-12-21）；QuantaAlpha 论文数改为 30 余篇并去掉「一年内」；研究方向新增「面向原创假说生成的类比推理」并排在第二，简介、经历、联系与页面描述按三个方向的新顺序改写；论文列表新增 ICLR 2027 的 OmniFigure 与 LongEmo（均为共同通讯作者）。另更正三处论文信息：ALPHES 的题名更正为 ALRPHFS，MemGovern 标为 EMNLP 2026 Findings，KnowMeBenchV2 标为 EMNLP 2026 Oral。只运行了 `pnpm build:site` 对应的 `build-32.mjs --production`，未重新生成中文字体子集（个人页不使用该子集）；产物只变了 `docs/people/ronghao-chen/index.html` 和 `docs/sitemap.xml` 的日期。合并后 GitHub Pages 与 Vercel 自动发布，广州 K8s 仍需手动 `pnpm deploy:k8s`。

- 2026-12-15 Euler 换新 logo（分支 `feat/euler-swan-logo`，从 `main` `d73a1c3` 开出；合并即对外发布，须维护者确认）：
  - Euler 只出现在 Work 页「实验室内部 / Inside the lab」一行（桌面 48px、窄屏 46px）。`version-32/assets/products/euler.svg` 换成飞鸟形 e：取自 Euler 仓库品牌文件 `branding/euler-logo.svg`，去掉白底圆角板，路径原样，viewBox 四边各收 26 单位，使图形占格子约 51%，与 OmniKnowledge（约 48%×52%）、AI4S News（约 56%×43%）一致。`content.js` 里 Euler 的 `iconKind` 由 `tile` 改为 `glyph`，白底格子、圆角与阴影用站点现有 `.app-icon`。
  - `pnpm build:site` 重新生成 `docs/`。构建会把 7 个文件改名（OmniKnowledge、OmniScholar、AI4S News、OmniMind 扁平版图标、站点 favicon、`three.iife`、`site.js`），内容逐字节不变：PR #28 与 #30 的 `docs/` 是在 CRLF 换行的检出里构建的，文件名按 CRLF 字节算哈希、入库时被 Git 转成 LF，名字与内容不符；LF 检出重建会改回内容哈希。今后在 CRLF 与 LF 检出之间交替构建还会来回改名，不影响页面，只让老访客多下载一次这几个文件。`sitemap.xml` 只有日期变化，已还原。
  - 历史原型里的旧 Euler 图（`version-22/platforms/euler.png`、`version-29/media/glass/plate-euler.jpg`）不被 v32 引用，保留未改。

- 2026-12-14 页脚备案号更新并居中对齐（分支 `fix/icp-number-center`，基于 `main` `772d37a`）：
  - 在 `artifacts/ui-prototypes/version-32/content.js` 将备案号由 `粤ICP备2026125776号` 改为 `粤ICP备2026125776号-2`（链接仍为 `https://beian.miit.gov.cn/`）。
  - 在 `artifacts/ui-prototypes/version-32/site.js` 与 `site.css` 调整 `.foot-meta`（`1fr auto 1fr`）列序与对齐：桌面端备案号 `.foot-icp` 置于正中列（`justify-self: center`），邮箱 `.foot-mail` 移至右侧列（`justify-self: end`）；`<= 720px` 单列纵向居中时按 品牌 → 备案号 → 邮箱 纵向排列（全部居中，保持与 DOM 焦点顺序一致）。
  - 运行 `pnpm build:site` 更新 `docs/`（自检 0 错 0 警；新增 `-`、`2` 为 ASCII，无需重生成 CJK 子集字体）；本机无头 Chrome 实测 `1440×900` 与 `390×844` 中英文页面，桌面端备案号中心与页脚版心中心严格重合（`712.5px` vs `712.5px`），0 控制台异常、无横向溢出。

- 2026-12-14 动态页更新（分支 `feat/news-omniknowledge-conference`，从 `main` `c6c07b7` 开出）。创始人看过本地小样（一行版与大卡片版）后选大卡片版，授权直接上线。
  - 新增 2026-12-11「会议」条目：OmniKnowledge 亮相第七届生物制造产业大会。配图是大会幻灯封面（抹去了主讲人姓名行）；按钮链到《科技日报》大会报道（该稿只有一句提到 OmniKnowledge，没有提实验室）；`build-32.mjs` 的外链白名单为此增加 `www.stdaily.com`。
  - 按创始人裁决删去「大事记」分类（筛选按钮、页面副标题、meta 与 `llms.txt` 小节名）：AI4S News 一条归「发布」，「πAI Lab 成立」只显示月份、不挂标签；动态标题、摘要与配图不提个人。

- 2026-12-09 移动端专属排版体系重构与 SEO/GEO 全面优化（分支 `feat/mobile-layout-seo-geo`，基于 `main` `c8af163`）：
  - **移动端专属排版（`version-32/`）**：全站 5 页升级 `viewport-fit=cover` 与安全区适配（`env(safe-area-inset-top/bottom)`）；在 `site.css` 建立 `<= 640px` 统一移动端比例尺（边距 `18px`、圆角、中英字号与行高、`>= 44px` 触控热区、触屏取消粘滞 hover）、关闭移动端首屏淡入与滚动隐藏（消除成员/卡片残影与不可见行）、强化滚动顶栏磨砂底防透字、页脚微信二维码改为屏幕底部居中悬浮卡且支持二次点击收起。首页 Mission 居中收紧消除死白断层，Layers 改为三阶渐变竖条陶瓷微卡并收紧 3D 纵横比；Work 去掉卡片露出域名、保留点击跳转，手机端主推卡（OmniMind）与更多产品/内部工具全部居中对称；News 筛选条居中并补齐中文首字悬挂标点；Blog 恢复 OmniKnowledge 原图比例、微胶囊标签与底部左对齐；Team 创始人卡改为白陶瓷融合与首屏可见个人主页链接，成员行尾圆形 `↗` 不压字，合作者补齐细分隔线。
  - **SEO / GEO 与子站链接优化（`build-32.mjs`、`site.js`、`work.js`）**：构建期由 `content.js` 自动生成 `robots.txt`（放行搜索与主流 AI 爬虫）、`sitemap.xml`（含 `xhtml:link` 中英互链与 4 个 `/people/<slug>/` 个人页）、`llms.txt`、`llms-full.txt`（中英双语权威事实文档）、`manifest.webmanifest`；全站 5 页 `<head>` 注入 `robots`、`og:locale`、`LLMs.txt` 发现标签及每页专属 Schema.org JSON-LD（`ResearchOrganization`、`WebSite`、`SoftwareApplication`、`NewsArticle`、`TechArticle`、`Person` 等）并在构建自检中做 JSON 解析校验；`<main>` 内注入 `.ssr-fallback` 静态语义 HTML 供非 JS 爬虫与 AI 引擎抓取（JS 环境下零闪烁）。同属 `*.piailab.cn` 的子站链接改用 `rel="noopener"`（移除 `noreferrer`，不加 `nofollow`）并补齐描述性 `title`。
  - **验证与构建**：`pnpm build:site` 生成 `docs/`（`99` 个文件，摘要 `023f6315e7e1ccbc`，自检 0 错 0 警）；本地无头 Chrome 逐页复拍验证 `390×844`（5 个中文页）、`375×667`（iPhone SE）与 `1440×900`（桌面英/中），无横向溢出、0 控制台错误与失败请求。未做真机 iOS Safari / 微信内置浏览器验证。

- 2026-12-07 内容更新（分支 `feat/site-content-refresh`，从 `main` `727bbf0` 开出，经 [PR #26](https://github.com/piai-lab/piai-lab.github.io/pull/26) squash 合并入 `main` 发布）。创始人授权提交、合并、删分支与部署；AI4S 技术报告上博客未见院士发布程序走完的记录，创始人 12-07 决定「全部上线，我来负责」。依据：知识库 12-05/12-06 材料、OmniKnowledge 线上站、AI4S News 宣发包 v1.4（12-07）。各项由创始人逐条选定：
  - OmniKnowledge：产品一句话与 12-01 动态摘要改为 Science-Ready 定位句；博客论文用 12-05 新标题，两枚失效 PDF 按钮换成不可点的「即将发布（arXiv 筹备中）」/ "Coming soon on arXiv"（沿用线上站措辞），去掉页数，摘要收紧。宣传片换成 12-06 新片（57 秒，720p，英文页放英文版 `ok-film-en.mp4`、中文页放中文版 `ok-film-zh.mp4`，旧 `ok-film.mp4` 删除）；该片未走院士要求的发布程序，创始人知情并决定照换。
  - AI4S News：产品一句话按 12-05 新标题改；博客新增技术报告（2026-12，英 / 中两份 PDF，用 12-05 新标题，PDF 封面仍是旧标题，创始人已接受），成为博客最新一篇。
  - 博客改版：创始人嫌原博客「跟产品发布一样」，要求借鉴 ai4snews.piailab.cn 的**形式**改成可以往下刷的博客流。现为：最新一篇是大卡（左图右文），其余是列表卡（左文右小图），手机上图在上；只放两篇技术文档（不放公众号文章）；配图取自报告与论文本身（AI4S 报告图 1 中英各一张，OmniKnowledge 论文图 1-1 只有英文版）；卡片带 #话题标签（从报告副标题、论文标题与图 1-1 选的；AI4S 第二个标签中英各照本语言副标题，意思略有出入，创始人 12-07 决定保持）与另一种语言的小链接，不写作者与页数。整张卡点开读者语言的 PDF；OmniKnowledge 卡显示「即将发布（arXiv 筹备中）」，不可点。删掉了原来的三维书页动画、两个大按钮与「报告要点」四条；`blog.html` 不再加载 `studio.js`；`site.css` 的卡片悬停抬起扩展到 `.card--link`。
  - 动态：删除「OmniScholar 发布 09-20」（作品卡保留）；「πAI Lab 成立」只写月份（`date: '2026-09'`）。独立单句的英文句末标点去掉（P07）。
  - 团队：创始人卡矮了约 1/3（肖像改为方形头肩裁切，1440 宽时 502 → 333px；600px 以下才上下叠放，手机上图为 4:3）；成员一行 5 人（900px 以下 4 人，最后一行不满时居中）。导语补上院长职衔（「由研究院院长、中国科学院院士贺福初领衔」），`team.html` 静态兜底文字同步；新增张宇航 / Yuhang Zhang（科学数据实习生，排在赖柯兆之后）；赖柯兆原先不显示职位，创始人 12-07 补为同一职位「科学数据实习生 / Scientific Data Intern」（PR #27），肖像用其本人照片经 gpt-image-2.6 改成团队统一风格（900×1125 WebP）。
  - 代码：`site.js` 的 `fmtDate` 接受只到月份的日期；`news.js` 宣传片源按语言取，地址直接写在 `<video src>` 上、`syncAttrs` 像图片一样同步它（原先放在 data-keep 视频的 `<source>` 里，页内切换语言后仍播旧语言的片子）；`blog.js` 按 `url` / `alt` / `status` / `tags` / `image` 渲染博客流（无 `url` 的显示 `status`、整卡不可点）。重新生成了中文字体子集（504 字）。`AGENTS.md`「动效与交互」一句同步改为 Blog 配图是静态示意图。
  - 验证：`build-32 --out .build-test/content-refresh` 自检通过（两份 AI4S PDF 外链可达）；Playwright + 本机 Chrome 实测 work/news/blog/team × 中英 × 1440/390，无控制台错误、无横向溢出，中英文页分别播放对应语言的影片（1280×720，可播放）。博客流另测 390/768/820/1000/1001/1440 × 中英：大卡在 1000px 及以下改为图在上；点大卡任意处打开读者语言 PDF，小链接打开另一语言，OmniKnowledge 卡不可点；键盘焦点框与卡片圆角一致；四路独立审查（形式、无障碍、代码、内容）确认的问题已改。发布前又对正式产物 `docs/` 做四路审查（产物、事实、与线上逐页对比、提交卫生），确认的问题（切换语言后宣传片不跟着换、手机上「研究院院长」被折开）已改；最终 `docs/` 上 7 个页面 × 中英 × 1440/390 无报错、无失败请求、无横向溢出。未在真机与其它浏览器验证。
  - 发布：广州 K8s 已滚动到 `v32-202612071514-896fb8ab`（3 副本分在 3 台节点，`piailab.cn` 国内线路返回的资源哈希与 `docs/` 一致）。本机没有默认构建机别名 `omnimind-web-deploy`，用 `PIAILAB_BUILD_HOST=omnimind-web`；`kubectl apply` 第一次下载 openapi 超时，镜像已推送，随后手动补完 apply / set image / rollout。**网关本地磁盘热备没有同步**：本机密钥登不上 `root@10.31.0.1`（publickey 被拒；网关主机指纹 `SHA256:YA7sq29evia5j9AJkDGNlpEoERU4w/EbpSxa7inBCO8`，与构建机记录一致），热备目录仍是 12-03 那一版，只在整个 K8s 集群停机时才会被用到；有网关权限的人重跑 `pnpm deploy:k8s` 即可补上。GitHub Pages 与 Vercel 随 PR #26 合并自动发布。
  - 已知、未处理：`docs/` 里早期手放的文件仍可按原地址访问但已无页面引用（如 `docs/team/he-fuchu.png`、`docs/products/`、`docs/vision/`），留待单独清理。

- 2026-12-02 合并 PR #22（新增团队成员赖柯兆）与 PR #9（新增闫明阳个人主页 `/people/mingyang-yan/`）：
  - PR #22 已 squash 合并入 `main`（`5243143`）。
  - PR #9 原基于 v22 且存在冲突；合并入 `main` 时保留 `client/public/people/mingyang-yan/` 源码，丢弃过时的 v22 原型改动，在 `artifacts/ui-prototypes/version-29/app.tsx` 的 `onSite` 映射中接入 `'Mingyang Yan': 'mingyang-yan'`，并重新运行 `pnpm build:site` 更新 `docs/`（现含四个站内个人主页）。

- 2026-11-30 新增团队成员赖柯兆（分支 `feat/add-kezhao-lai`，提交并创建 PR）：
  - 在 `artifacts/ui-prototypes/discovery-data.json` 的 `members` 末尾（`郑蓉锋 / Rongfeng Zheng` 之后）新增 `赖柯兆 / Kezhao Lai`，头像为 `client/public/team/kezhao.webp`（900×1125 WebP，按团队头像风格生成并嵌入 `assets`）；暂不设置职位及站内个人主页。
  - 运行 `node artifacts/ui-prototypes/version-29/make-cjk-subset.mjs` 更新 `artifacts/ui-prototypes/version-29/fonts/noto-sans-sc-v29.woff2`（263 字符，75,020 bytes），再运行 `node artifacts/ui-prototypes/build-29.mjs --production` 生成 `docs/`，产物为 `app-5d86d5bc246b9056.js`、`site-cfdbba856230899f.css`、`noto-sans-sc-v29-KVQTNLZS.woff2` 与 `portrait-06ba0ebbac96c2bd.webp`（`portraitCount: 17`）。
  - 本机无头 Chrome 1440×1100 验证 `docs/` 英文默认页与 `?lang=zh` 中文页的 `#team` 区块均正常渲染 `Kezhao Lai` / `赖柯兆` 及新头像，未发现破图或缺字；合并与线上部署待维护者审核 PR 后进行。

- 2026-11-30 人物资料更新（分支 `fix/profile-citations-collaborators`，基于 SSH 拉取的 `main` `045bd42`；用户确认资料后授权 push，按规范提交、推送并创建对应 PR；合并与生产部署不在本次授权范围，实际提交与 PR 状态以 GitHub 和会话交付为准）：
  - 按用户确认，将陈镕浩个人页 `client/public/people/ronghao-chen/index.html` 的中英文 Google Scholar 被引数从 698 更新为 800、H-index 从 14 更新为 16，日期改为 2026-11-30；指标由用户提供，未另行联网核验。
  - 共享人物数据移除 Qizhen Lan，在 Huacan Wang 后加入张硕 / Shuo Zhang（中文名由用户后续确认），合作者仍为 6 位；头像使用用户提供的 480×640 原始 PNG，嵌入 assets 后由现行构建外置，原字节一致。未提供职位与单位，因此不补写；沿用原有中英文姓名渲染，无组件行为改动。其他人物资料不变。
  - 用现有本机 Node 24.14.0 和复用依赖运行 `make-cjk-subset.mjs` 更新中文字体（含「张硕」），再运行 `build-29.mjs --production`，当前生成 `app-3245149e8a3d2298.js`、`site-d1ebce8ca50eb3a9.css` 与 `portrait-fe07e99d810bf8f4.png`。旧 Qizhen Lan 的生产头像由构建移除，历史源图片未删除。现有 TypeScript 检查及 `git diff --check` 通过（现有 tsconfig 不覆盖 v29，v29 另由 esbuild 构建验证）；补改后浏览器确认英文个人页 H-index 16 和中文名单张硕 / Shuo Zhang，保持汪华灿之后的顺序。
  - 实际本机浏览器检查英文 1440×900 合作者截图、中文 390×844 合作者截图，以及中英文个人页的 800 次与日期；新头像加载正常，所测首页和个人页无横向溢出。语言按钮自动点击超时，中文状态改用 `?lang=zh` 直接验证，未声称该交互实测通过；未做控制台日志采集、多浏览器与真机验证。
  - 本地审阅服务 `http://127.0.0.1:4329/`（`docs/`）保留供本轮审阅，非线上结果。

- 2026-11-30 「动态」区连续缓慢无缝滚动（分支 `feat/news-continuous-marquee`，已由 `pnpm build:site` 更新 `docs/` 并同步广州 K8s、GitHub Pages 与 Vercel）：
  - 在 [app.tsx](artifacts/ui-prototypes/version-29/app.tsx) 与 [site.css](artifacts/ui-prototypes/version-29/site.css) 将 `#news`（动态 / News）升级为 GPU 合成层 `translate3d` 亚像素连续无缝循环滚动（约每张卡片 8.5s 匀速左移），保留右上角左右箭头双向无限平滑翻页、鼠标/触屏横向拖拽（含释放惯性，不劫持纵向滚动与卡片外链点击）及触控板双指横向滑动；鼠标悬停在卡片或翻页按钮上、键盘 `:focus-visible` 聚焦（及聚焦时按 `P` 键）、区块离屏或标签页隐藏时平滑暂停并释放 `requestAnimationFrame`；`prefers-reduced-motion: reduce` / `?motion=reduce` 自动回退为单列表原生横向吸附滚动。正式产物 `app-fb9aa6d974c3033f.js` / `site-7078125e62b58dee.css`，实测 1440×900 中英文、390×844 中文与 `?motion=reduce` 均无横向溢出与控制台错误。

- 2026-11-30 国内专线部署与前端无损提速（[PR #18](https://github.com/piai-lab/piai-lab.github.io/pull/18)，已 squash 合并入 `main` `4dd65b4`，广州 K8s、GitHub Pages 与 Vercel 均已同步）：
  - **前端无损提速**（不改 v29 视觉、排版、文案与视频画质）：将 [build-29.mjs](artifacts/ui-prototypes/build-29.mjs) 原先内联进主样式表的 1.7 MB Base64 TTF 字体与中文字体拆分为独立 `.woff2`（`version-29/fonts/` + `version-29/fonts.css`，退休重复的 `version-29/cjk-fonts.css`，`make-cjk-subset.mjs` 同步直出 `.woff2`），主阻塞 CSS 由 **1,818.6 KB 降至 18.6 KB**（Gzip 传输仅 **~5.0 KB**）；英文默认态不下载 75.9 KB 中文字体（仅 `?lang=zh` 或切中文时按 `unicode-range` 自动拉取）；补齐首屏字体与响应式海报图 `<link rel="preload">` 及 `<script defer>`；7 张未转码 RGB PNG 肖像在 v29 构建侧对齐为 Q92 WebP（4.79 MB 降至 363 KB，`discovery-data.json` 保持未动以兼容历史构建）。
  - **广州 K8s + 10.31.0.1 专线网关 + 雷池 WAF 正式切流上线**（见 [deploy/k8s/README.md](deploy/k8s/README.md)）：阿里云 DNS `piailab.cn`（`@`）`默认` 线路与泛解析 `*` 已指向广州电信千兆专线 `183.6.47.156`（经雷池 WAF `10.16.4.173` / 转发源 `10.16.0.88` 卸载 HTTP/2 TLS → `10.31.0.1` `nginx-proxy` 五节点上游池 `k8s_piailab_site` + 本地磁盘热备 `/opt/nginx/webroot/html/_piailab_fallback` → `alauda-global` 集群 `hy` 命名空间 `Deployment/ymy-piailab-site` 跨节点 3 副本，`NodePort: 30805`）；`@` `境外` 线路指向 `216.198.79.1`（Vercel），`www` 保持指向 Vercel CNAME，兼做海外就近访问、Vercel 证书自动续期与异构热备源。雷池 WAF 已更新包含 `piailab.cn` 与原有全部 31 个域名的 Let's Encrypt 证书（有效期至 `2027-02-28`）。公网实测国内全链路耗时约 **142ms**（TTFB 43–122ms，原 Vercel 约 1.75s），严格证书校验通过（`SSL certificate verify ok`、`HTTP/2 200`）。

- 2026-11-28 文案修订（分支 `fix/site-scaling-discovery`）：按创始人裁决，首屏标题由 “Towards autonomous science / 迈向自主科学” 改为 **Scaling Discovery**（中英文相同、只用英文），第二节由 “Autonomous scientific discovery / 自主科学发现” 改为 **Research agents / 科研智能体**；「自主科学」类措辞整体撤销。改动字符串：首屏标题与副句、文档 title 与 meta description（含 `build-25.mjs` 静态 title/meta）、基础设施与科研智能体两节导语、新闻 “Founded πAI Lab” 一条、科研智能体演示的无障碍标签与说明行、刘灶渠个人页的相关描述。v25 布局、视觉与动效未改；`docs/` 由 `build-25.mjs --production` 重新生成。其它成员个人页未动。
- 2026-11-28 第二次文案对齐（分支 `fix/site-final-wording`）：创始人改定首篇推文终稿后，首屏副句与 meta description 改为终稿使命句「致力构筑科学发现自主迭代的跃迁体系，在科学前沿，尤其是生物医学领域，做出重大原创发现」（英文 “To build a system in which scientific discovery iterates autonomously and advances by leaps, and to make major original discoveries at the frontier of science, especially in biomedicine”），与 GitHub 组织主页一致。终稿删去了「坚持基础设施先行」，AGENTS.md 相应更新。手机菜单与联系句已在 PR #14 更新。

- 历史上线：`feat/lab-v21-design-handoff` 经 [PR #7](https://github.com/piai-lab/piai-lab.github.io/pull/7) squash 合并入 main；push 到 main 即触发 Pages workflow 与 Vercel 生产部署。回退用 revert 合并提交。续接时先核对 `git status --short`、`git log -3 --oneline`。
- 现行生产源码为 `artifacts/ui-prototypes/version-32/`（见下方「第 32 版」；分支 `feat/site-v32` 合并并发布之前，线上仍是 v29）；v29 为上一版生产（2026-11-28 起，单页，见「第 29 版」），v25、v22 为更早的历史。20/21/22 页面设计未改。发布状态以对应 PR、main 提交的 Pages workflow 与 Vercel 部署为准，不将本地构建当作线上证据。
- 广州 K8s（`piailab.cn` 国内默认线路）、Vercel（`piailab.cn` 境外线路 / `www.piailab.cn` 热备）与 GitHub Pages（`piai-lab.github.io`）共用仓库内同一份已提交的 `docs/`。正式构建为 `pnpm build:site` / `node artifacts/ui-prototypes/build-32.mjs --production`，输出五个页面（`/`、`/work/`、`/news/`、`/blog/`、`/team/`，都是目录形式的 `index.html`）、带内容哈希的 assets、第三方许可、404 与四个个人页；不发布 preview、baseline 或截图。国内广州集群通过 `pnpm deploy:k8s` 发布镜像与网关热备，Vercel 跳过依赖安装/重建并在合并 `main` 后自动发布。不要手改生成产物。
- 默认 `node artifacts/ui-prototypes/build-32.mjs` 只生成 `.build-preview/site-32/`（`.build-preview/` 与 `.build-test/` 已忽略）。`build-29.mjs`、`build-25.mjs`、`build-22.mjs`、`build-21.mjs` 是历史构建器：只生成各自的历史预览，带 `--production` 一律直接拒绝并指向 build-32（v32 起，取代此前「build-25 带 `--production` 会覆盖 `docs/`」的说法）。其余历史草稿保留，不能整目录 stage。


## 第 32 版（现行生产，取代 v29）

- 创始人批准的多页重设计。源码 `artifacts/ui-prototypes/version-32/`，构建器 `artifacts/ui-prototypes/build-32.mjs`（`pnpm build:site` 调用它）。本文按 v32 发布后的状态写；分支 `feat/site-v32`（从 `origin/main` 开出）合并并发布之前，线上仍是 v29。
- 站点结构：首页 = 首屏玻璃视频 + 使命（标志图）+ 三层图（基础设施—世界模型—科研智能体，一束光上升、成果回流）；Work、News、Blog、Team 各为独立页面，页脚是社交条（微信、小红书、X、GitHub）。Work 页五个产品，OmniMind 排第一。Team 页突出创始人，成员显示职位、合作者显示单位（未提供的不补）。贺福初院士只在文字里提及，不做人物卡、不放链接（创始人 2026-12-02 裁决，取代此前整卡链接 π-HuB 页面的约定）。视觉：一套浅色语言，玻璃只在首屏视频里用（细则见 [AGENTS.md](AGENTS.md)「视觉品味」）。
- 源码约定（构建器依赖它，违反时构建失败并逐条列出，不写任何文件）：五个页面是源码根目录的 `index/work/news/blog/team.html`，用静态 `<link>`/`<script>` 与相对地址；站内页面链接写 `index.html` / `work.html` 等，构建器改写为目录地址；对 `assets/`、`vendor/` 下文件的引用一律是以 `assets/` 或 `vendor/` 开头的整串字面量（不拼接）；个人页链接写根路径 `/people/<slug>/?lang=<en|zh>&theme=light`；不用 `document.write`、ES 模块、CDN 或运行时 fetch；页面判断逻辑不拿页面文件名做比较。源码文件直接从文件夹打开也能用。开发说明在本地的 `version-32/README-dev.md`（git 排除，不发布）。
- 语言：默认英文，只有 URL 带 `?lang=zh` 才显示中文（不用 localStorage、cookie、`navigator.language`）。每页 `<head>` 在任何样式表之前有逐字固定的首帧脚本（`build-32.mjs` 的 `FIRST_FRAME`，构建器不压缩它、逐页检查位置），CSS 以 `html[lang="zh-CN"]` 区分中文排版。所有中英文案在 `content.js` 的一张表里（每条 `{en, zh}`）。构建器给每页加 canonical 与 hreflang（`en` 与 `x-default` 指向页面本身，`zh-CN` 指向页面加 `?lang=zh`）。
- 中文字体：只有一个子集文件 `assets/fonts/noto-sans-sc-subset.woff2`，在 `site.css` 里用 CJK `unicode-range` 声明，所以英文页面不下载；不得 preload。旁边的 `assets/fonts/noto-sans-sc-subset.chars.txt` 记录它覆盖的全部字符（只做检查，不发布）。改了中文文案或人名之后重新生成两者：`node artifacts/ui-prototypes/version-32/tools/make-cjk-subset.mjs`（生成器随源码入库，不发布）；漏字时 `build-32` 会报出缺哪些字及其所在文件并失败。字体许可（SIL OFL 1.1）已写进 `THIRD_PARTY_NOTICES.txt`。页脚备案号「粤ICP备2026125776号-2」在英文页也显示，属于 CJK 文字。
- 构建器做的事：从页面出发发现文件（不扫目录），把引用改成根路径并按内容哈希命名（自底向上），esbuild 压缩 CSS/JS，加 canonical / hreflang / Open Graph / Twitter 标签，页面写成 `<目录>/index.html`，再对写出的树自检：`assets/` 恰好等于清单；链接与资源爬检（每个 href/src/url 都落在树内，外链须在 `build-32.mjs` 的 `ALLOWED_EXTERNAL_HOSTS` 里并逐条打印）；CJK 字符都在子集里；不含内网地址、主机名、密钥名、家目录路径或开发工具名。`docs/` 里手放的文件保留，`docs/assets/` 由构建器独占。
- 构建、预览与验证（本机不开浏览器）：
  - `pnpm build:site:preview` 或 `node artifacts/ui-prototypes/build-32.mjs [--out .build-test/<名字>]` 生成预览树（`--out` 只能在 `.build-test/` 或 `.build-preview/` 里，`--src` 可指向另一份源码）。已构建的树用根路径，不能直接双击打开，要在服务器根目录下访问。
  - 截图核验用仅存于本地、不入库的开发工具（不写进任何站点文件）：既能直接截源码页面，也能把已构建的树当站点根目录来截（页面按目录地址访问）。
  - `pnpm build:site` 才写 `docs/`；自检不过则不写。
- 发布（三个目标，同一份 `docs/`）：
  1. `pnpm build:site`，提交源码与 `docs/`，走语义分支与 PR，squash 合并入 `main`；GitHub Pages（`piai-lab.github.io`）与 Vercel（`piailab.cn` 境外线路、`www.piailab.cn`）随即自动发布，Vercel 不重建，直接用 `docs/`。
  2. 广州 K8s 与网关热备（`piailab.cn` 国内默认线路）**手动**：`pnpm deploy:k8s`。需要 `KUBECONFIG` 指向实验室集群配置（脚本用 kubectl 读取镜像仓库凭据并滚动更新）；默认的构建机 ssh 别名在本机不存在时，设 `PIAILAB_BUILD_HOST` 为可用的 ssh 目标，网关与镜像仓库地址也可用 `PIAILAB_GATEWAY_HOST`、`PIAILAB_REGISTRY` 覆盖，细节见 [deploy/k8s/README.md](deploy/k8s/README.md)。镜像标签前缀取自 `package.json` 里 `build:site` 的 `build-<N>.mjs`（现为 `v32-…`）。
  3. 不要在 `docs/` 上手改生成物；回退用 revert 合并提交，再重新执行 `pnpm deploy:k8s`，不运行历史构建器。
- nginx（`deploy/k8s/nginx.conf`）为多页做了两处调整：HTML 一律 `no-cache`（页面引用的哈希文件随每次发布整体替换，不能让旧页面指向已不存在的文件），目录页不带斜杠时返回相对地址的 301（`absolute_redirect off`）。`/assets/` 仍是 `immutable`。从旧单页站来的链接 `/#work`、`/#news`、`/#team`、`/#people`、`/#research` 由首页的内联脚本转到对应页面（保留查询串）。
- 已知缺口：ICP 备案号在英文页也用到 CJK 字，如果它落在子集的 `unicode-range` 里，英文页也会下载中文字体（体积以子集大小为准）；是否给 `.foot-icp` 单独指定字体由源码方决定。构建器不核对 woff2 里实际有哪些字（只核对字符清单）。
- 已有 `docs/` 里遗留的 `brand/`、`news/`、`team/`、`products/`、`vision/` 等手放目录未处理：其中 `news/`、`team/` 现在同时是新页面所在目录，旧图片仍可按原地址访问；没有 `index.html` 的目录（如 `/products/`）在 nginx 上会返回 403 而不是 404（未测，据配置推断）。

## 第 29 版（2026-11-28，上一版生产，已由 v32 取代）

- 用户 2026-11-28 批准首屏以下的 `version-30/home-apple` 原型（「可以的」），定「默认全英」，随后授权「提交并上线」（含提交、PR、合并与部署）。分支 `feat/site-v29`，从 `origin/main`（`785f579`）开出。
- 首屏：「倍增」玻璃细胞分裂视频 + 一行 Scaling Discovery + 两个按钮（用户选定 D）。首屏以下：苹果产品页式，使命四行配玻璃 π；研究为三层玻璃塔，科研智能体、模型、基础设施各一句；作品为四张玻璃底座卡片；动态为左右滑动卡片，只有日期或会议与标题；团队为彩色圆形照片和姓名；结尾为邀请句、邮箱、一句机构介绍，页脚保留备案号。无序号、无图注、无框图，首屏以下不自动播放动效。
- 语言：只有 `?lang=zh` 显示中文，其余一律英文（含中文浏览器）。首帧语言脚本在 `build-29.mjs`。英文使命沿用已定译法；英文结尾邀请句为「Join us in driving a leap in the scale of scientific discovery」（新译，用户未逐字审）。只做浅色。
- 源码：`version-29/app.tsx`、`content.ts`（全部中英文案、链接与备案号）、`site.css`、`hero.tsx`/`hero.css`、`media/`（首屏视频与海报、`glass/` 玻璃图、`portraits/` 7 张 PNG 肖像的 Q92 WebP 转换产物）、`fonts.css` 与 `fonts/`（从 `discovery-fonts.css` 无损拆分的 `Inter` 分段 WOFF2，以及 `noto-sans-sc-v29.woff2` 中文字体子集；改中文文案后运行 `make-cjk-subset.mjs` 直接重生成 `.woff2`，原内联 `cjk-fonts.css` 已于 PR #18 退休）。玻璃图由 `version-30/home-a-glass` 等原型渲染，原型目录未入库。
- 构建与浏览器检查在实验室服务器上跑（本机不跑 node/Chrome）。上线前检查：1440×900、390×844 中英文逐区块截图，820、1920 宽英文；无横向溢出、无控制台错误、无缺字（只用 Inter 与 Noto Sans SC），正式站 33 个资源链接与三个个人页均 200。只测了无头 Chrome，未测 Safari 与真机。
- `docs/assets` 删除了 7 个已无引用的 v25 文件（旧 app/site 与两张图）；`docs/` 其余手放文件（brand、news、products、team、vision 等）保留未动。
- 未做：「了解研究体系」等子页面（原型里的入口暂未上站）；ECDD 英文全称与发表处待补。

## 第 25 版（2026-10-31，上一版生产，已由 v29 取代）

- 用户明确选择“线上原版：左文右周天，研究区依次展开”，这是布局基准；2026-10-31 已进一步批准本候选发布。v23 整体候选、v24 布局继续被否决，不恢复待采用状态。
- 原型类型原为 `decision-candidate`，现已获用户批准，作为本次发布视觉真值。保留 v22 首页/研究/新闻/人物/联系的完整结构、字体与色彩；精简两段研究导语。CSS 除来源注释，只修 681–960px 周天右侧溢出取景。
- 已批准原型入口为 `version-25/preview/`（原审阅端口 4325），正式输出为 `docs/`。本地服务器只用于本轮审阅/验证，发布完成后回收；复看可重新启动，无需保留后台进程。
- 构建：`~/.local/zcode-node/node-v24.14.0-darwin-arm64/bin/node artifacts/ui-prototypes/build-25.mjs [--production]`。16 张照片原字节外置；三个个人页复用共享构建器，从 `client/public/people/` 生成，只有首页返回路径适配，不改个人站源码。
- 复用：v25 app/site 从 v22 copied-adapted；资源网络、SiteMotion、logo、Radix Sheet、Lucide direct-import 原 owner。周天从 v22 copied-adapted，原环面/构图/12环/5层/24秒运镜不变，10条主环边缘换为细倒角实体以改善前后遮挡，副环光点与拖尾收弱。未采用 v24 中央构图和宽亮金属带。
- 自主发现从 v23 copied-adapted，保留 P/R/可见性修正；当前探测轨迹突出，抵达后保持 0.6s 再收拢，完成轨迹平滑退到次级。模型、数据、路径与合成演示说明不变。资源网络仍为 2.5D 概念视觉。
- 星空从 v22 copied-adapted：主题切换不重新生成点位/时钟，浅色显示同一几何的稳定子集；reduced motion 关闭视差。语言切换先更新 lang 再补偿当前阅读锚点，首页保持顶部；导航定位标题；页脚动画补页面隐藏暂停。
- 实际浏览器：in-app Chromium 1440×900、768×1024、390×844、360×800 的代表性页面，覆盖中英/深浅首屏、研究、新闻、团队和联系；未见横向溢出及控制台 warning/error。平板取景修正后重看。10位团队成员+6位合作者完整展开，Founder与其他人物同尺寸。
- 交互证据：周天暂停切主题 time=34.150不变、R回到0；自主发现暂停切主题 time=2.383不变、R回到约0.2；主题前后4个canvas、星点几何990个；资源缩放1→1.12；手机菜单导航焦点落在 team-heading；Founder页与返回保留 en/light；motion=reduce 下发现time=23、frames=1，按R不启动，星空time=0；离开发现区后state=offscreen。未做真机、多浏览器或长期性能验证；隐藏生命周期有源码检查，未另做后台标签实测。
- 截图：`version-25/screenshots/desktop-dark.jpg`（1440×900，周天t=3定帧）、`mobile-zh-light.jpg`（390×844，实时画面）。截图为审阅记录；用户随后批准本候选。默认入口保持实时播放。
- 最终 JS SHA256 `7c393fa6f853e5db8cb80182354878e4e14d3711b25fe62228ef10645ea05b5b`；CSS SHA256 `e45f5affa1ba563faca421e12f4505468fcc66a9b63b4c214f786daf905c0289`。
- 正式构建的 JS/CSS SHA256 与上述批准产物完全一致；仅生产文件名增加内容哈希。20 个首页资源引用闭合；三个个人页与 source 比较，仅陈镕浩的三条首页绝对链接归一到 `/`，其余内容保留。
- 发布接线经独立只读审查：v25 运行依赖均有版本控制来源，无 v23/v24 运行依赖；35 个实际贡献 bundle 的 npm 依赖版本均在许可文本中。默认预览已取消失效的 baseline/team 复制。发布前浏览器核对实际 1200×750 与 325×703 的代表性状态，中英/深浅切换、4个canvas、无横向溢出、无控制台warning/error，Founder页跳转保留 zh/light。v25 上轮完整代表性验证仍见前述记录。
- 从 Git 暂存区导出干净目录复建，75 个 docs 文件均与待发布产物一致；预览构建不修改 docs。源码 diff whitespace 检查通过；生成的 Three.js shader 字符串与原始许可保留上游空白，不改动批准 bundle。
- 本轮仅提交 v25 源码、正式构建接线、许可与 docs 产物；其它历史草稿不提交、不删除。未创建 worktree。提交、合并及两域名线上验证的最终证据放在本轮发布 PR 与会话交付中。


## 第 23 版（2026-10-30，被否决，仅历史）

- 当前工作区：`feat/lab-v23-prototype`，基线 `4452047`（PR #10 已合并，包含陈镕浩个人页）。本轮先确认 tracked 干净且无 untracked 冲突，再从 `03055f6` fast-forward；历史草稿完整保留。未提交、未推送、未部署，未创建 worktree。
- 原型类型：`decision-candidate`，本候选即待审视觉真值；不是旧版逐像素复刻。入口 `artifacts/ui-prototypes/version-23/preview/index.html`，同目录 `baseline.html` 为当前 `docs/index.html` 原样复制。
- 构建：`~/.local/zcode-node/node-v24.14.0-darwin-arm64/bin/node artifacts/ui-prototypes/build-23.mjs`。仅写 `version-23/preview/`，不导入旧构建的发布副作用，不修改 `docs/`、`client/public/` 或 v22。
- 预览：`python3 -m http.server 4323 --bind 127.0.0.1 --directory artifacts/ui-prototypes/version-23/preview`；打开 `http://127.0.0.1:4323/`。该历史服务已停止，当前使用 v25 的 4325 预览。原 URL 支持 `?lang=zh`、`?theme=light`、`?motion=reduce`、`?t=3`（周天定帧）。
- 页面与布局唯一候选入口：`version-23/app.tsx`、`site.css`。保留既有首屏标题与人员事实；调整标题字级/字族关系、周天占幅、研究导语、新闻左右阅读布局、四列人物布局与收尾。手机独立重排，成员与合作者全部展开。
- 复用：周天、资源网络、全站星空、SiteMotion、logo、Radix Sheet、Lucide 为现有组件 direct-import；自主发现从 v22 copied-adapted，仅补键盘 P 暂停/继续、R 重播与可见性控制，未改变数学模型/轨迹/叙事。资源网络仍是 2.5D 概念图，自主发现仍是合成演示。
- 交互修正：语言改变先更新 html.lang，再补偿当前阅读锚点；新闻桌面导航滚动到非 sticky 的内容起点；联系区 SVG 在页面隐藏时暂停。主题/语言不重建场景。
- 资源：16 张照片无损外置，保留原字节与原有 lazy 属性；首页 HTML 5.6 KB、JS 1.07 MB、CSS 1.91 MB（含离线字体），照片共 5.43 MB，未作网络加载速度或真实设备性能结论。三个个人页只复制到预览并适配返回候选路径，源站不改。
- 实际验证：本机 in-app Chromium 浏览器审阅 1440×900、768×1024、390×844、360×800，覆盖中英文/深浅主题的代表性状态、研究图、新闻、团队与联系；未见横向溢出或控制台错误。手机菜单选项导航/关闭/焦点返回正常；Founder 个人页及返回保留语言与主题；资源网络缩放值可改变；切主题/语言仍为 4 个 canvas；自主发现 P 后 time/frame 保持不变，R 回到 0；`motion=reduce` 下 P/R 保持静态。截图不代替完整多浏览器/真机验证。
- 截图入口：`version-23/screenshots/desktop-dark.jpg`、`baseline-desktop.jpg`、`mobile-zh-light.jpg`。
- 候选产物 SHA256：`assets/app.js` 为 `93a90a296842270d3e03ce5b5bdb9556e6e3d7ae190f5924f71ad4fec6899cea`；`assets/site.css` 为 `d37e28e4fbf68556a4c6f08d7a78ad170391a94e1f559a0519541457c60a1e36`。

## 第 24 版（2026-10-30，布局被否决，仅历史）

- 用户原话：“布局还不如之前的”。中央周天叠前景标题、sticky pullback、交错研究区、双列新闻的布局方向撤回，不再作为待批准候选。
- 代码：`artifacts/ui-prototypes/version-24/`；构建：`artifacts/ui-prototypes/build-24.mjs`；仅输出 `version-24/preview/`。
- 本机服务：`http://127.0.0.1:4324/`，根目录为上述 preview；进程为本任务启动的 `python3 -m http.server`（exec session 3821）。该历史服务现已停止，由 v25 预览取代；不能视为已交付/已接受版本。
- 已构建、浏览器实际看过英文深色桌面 1440×900 的首屏、资源网络、自主发现与新闻。发现研究导航按 h2 滚动会遮住图形上沿；未修复，因布局随后被否决。未完成全矩阵验证，不沿用 v23 验证结论。
- 场景可独立复用候选：`version-24/celestial-replica/` 从 v22 copied-adapted，五个主环增加空心倒角金属截面，收弱原颗粒/flare；12 环、五层分类与 24 秒运动共享原 owner。几何/语法/focused TypeScript 数值检查通过，浏览器完整生命周期未复验；用户未单独批准该材质。
- 无 commit、push、生产写入或新 worktree；v22、`docs/`、`client/public/` 保持原样，历史草稿保留。

## 第 22 版入口（历史上线基准，已由 v25 取代）

以下路径相对 `artifacts/ui-prototypes/`：

| 用途 | 入口 |
| --- | --- |
| 当前候选 / 对照 | `piai-redesign-22.html` / `piai-redesign-21.html`、`piai-redesign-20.html` |
| 构建 / 页面与文案 | `build-22.mjs` / `version-22/app.tsx` |
| 全站布局、字级和主题 | `version-22/site.css` |
| 唯一星空 | `version-22/starlight-backdrop.tsx` |
| 周天 | `version-22/celestial-replica/`；24 秒循环 |
| 资源网络 | `version-22/model-dikw/` |
| 自主发现 | `version-22/autonomous-discovery.tsx`、`version-22/discovery-observatory.js` |
| 截图证据 | `piai-22-dark.png`、`piai-22-light.png`、`piai-22-compare-dark.png`、`piai-22-compare-light.png`、`piai-22-wheel-loop.png` |

## 第 22 版做了什么

- **一个空间**：星空只由 `starlight-backdrop` 绘制，三层视差、缓慢呼吸，覆盖全站；周天、资源网络、自主发现删除各自星点并改为透明合成，不再出现场景“星空方框”。
- **首屏**：保留左文右周天。标题 Towards autonomous science / 迈向自主科学（用户提出 towards 方向后选定）；副句 “We build AI-ready scientific infrastructure and study agents that carry inquiry from hypothesis to evidence / 构建 AI-ready 科学基础设施，研究智能体如何从假设走向证据”。删去眉标、摘要列表和底栏。
- **去重复**：删除使命段、研究编号与章节横栏；品牌名只留导航 logo、页脚版权和文档标题。
- **结尾**：Open to collaboration / 欢迎研究合作，一句合作范围 + mailto。替换已否决的“让科学发现继续向前”。
- **浅色主题**：用户否决暖黄后改为冷灰白（`#f3f5f7`）+ 深青 `#1d5964` + 墨蓝 `#26476b`，四个场景同步。
- **色彩职责**：铜金在深色里只表示“观测 / 证据”（自主发现）与周天金属；Founder、系统类别改用 accent / muted。
- **团队**：新增吴俣帅 / Yushuai Wu（简历职位 Researcher / 研究员，照片仅把冷灰底换成团队统一的米白底，脸与服装未改）；成员顺序按用户指定：贺福初、刘灶渠、陈镕浩、吴俣帅、杨靖宽、徐志豪、闫明阳、任秋燃、李文俊、郑蓉锋。
- **字体**：v22 改用自己的 Noto Sans SC 子集 `version-22/cjk-fonts.css`（覆盖 v22 全部中文，含“俣”“帅”）；21 仍用 `research-cjk-fonts.css` 不变。
- **结尾**：标题与说明、邮箱改为底边对齐，消除左低右高；中文说明在逗号处换行。
- **节奏**：章节间距收为 `clamp(112px,9.5vw,144px)`；研究系统四列标题对齐；自主发现图形与标题拉开、手机端隐藏走位异常的流程点。
- **自主发现**：保留“粒子轨迹被隐藏的力弯折”的具体物理画面（用户否决了更抽象的假设地形）。青色扇面是后验仍允许的解释各自预测的路径，每次观测后收拢；两个力的光核随后验均值与不确定性变亮、变紧；删除标题 HUD、图例、浮动标签与四步流程条；数字全部来自 `discovery-model.mjs`（新增导出 `weights`、`hypotheses`，对 v21 无影响）。用户否决了剩余解释数读数和研究方向→成果之间的过渡句（“说得太具体”），均已删除，不再加回。
- **下半页**：研究方向之后依次为 News & Events、团队、联系。用户已删除 Selected work（论文列表）与 Research systems，研究系统未来另做独立页面。News & Events 时间线按日期倒序：2026.10.10 OmniKnowledge 发布、09.20 OmniScholar 发布、09.16 OmniFigure 投稿 ICLR 2027、09.15 AI4S News 发布、09.01 πAI Lab 成立；发布条目整行链接对应平台，不写介绍。时间线下方一行 Platforms：AI4S News、OmniScholar、OmniKnowledge、Euler，只放图标、名称和外链（新标签页，rel=noopener）。图标取自各产品的线上站点或仓库：AI4S News 用小信鸟（`apps/web/public/messenger-bird.svg`），OmniScholar 用 `icon.svg` 的白色主形，Euler 用 `euler-logo-dark-white-exact.png` 转成 alpha，OmniKnowledge 没有图片图标，沿用其界面中的 Lucide `BookOpen`。四个图标统一以 CSS mask 单色渲染，跟随 `--ink`，悬停时取 `--accent`，深浅主题都适用，源文件在 `version-22/platforms/`。人像加细光边；联系区以三道倾斜轨道和缓行光点收束（SVG，离屏/减少动态时暂停）。间距统一用 `--section`，收尾标题用 `--closing`。Founder 保持与成员同尺寸（用户否决放大）。字级整体上调一档：导航 15px、语言 14px、栏目小标 13px、人物职位 14px、页脚 13px、方法说明 12.5px。

## 已知未决

- 团队成员照片为米白底，在冷色浅色主题中略偏暖；合作者照片底色不一，未处理。
- 资源网络为生成概念图 + 局部网面运动的 2.5D 实现；自主发现为合成主动学习演示，均不能宣传为实测发现。
- 标题字体有系统回退，跨系统一致性未验证。

## 历史 v22 运行与验证

```sh
pnpm install --frozen-lockfile
node artifacts/ui-prototypes/build-22.mjs
python3 -m http.server 4318 --bind 127.0.0.1 --directory artifacts/ui-prototypes
```

打开 `http://127.0.0.1:4318/piai-redesign-22.html`。`?lang=zh`、`?theme=light`、`?motion=reduce` 直达对应状态。本机 Homebrew Node 缺动态库，使用 `~/.local/zcode-node/node-v24.14.0-darwin-arm64/bin`。

- **细节审阅（v22）**：中英文人物职位、合作者单位、方向导语与新闻说明按词组换行（`ph()` + 全局 `.keep`），不再从词中断开；自主发现减弱候选探针列与后验光晕，镜头略上移；联系区轨道缩小、降低不透明度并加径向遮罩，避免压住标题；页脚图标线宽统一 1.5；新增 `--spark` 光点色以适配浅色。
- 22 HTML SHA256：`f05c639b1a28373fce7d8d41bab42e0c05050b58cfed5788dd994412e9d76200`；21 `149162c5…1c94716`、20 `2ecc861a…7741f` 未变。
- 2026-10-12 用 Playwright + 系统 Chrome 实测：桌面 1440 与手机 360/390，中英文 × 深浅；周天 1/7/13/19/25 秒定帧，25 秒与 1 秒姿态一致、无停顿；`?motion=reduce` 停在静止帧；主题切换不重置周天时钟、不累积画布（4 个 canvas）；355/375/390/768/1440 无横向溢出；无控制台错误。
- 链接：Founder 整卡 → `/people/zaoqu-liu/?lang=&theme=`，返回 `piai-redesign-22.html` 并延续语言与主题；贺福初 → π-HuB 指定页；邮箱 mailto；Haros → GitHub。
- 截图为定帧，不代表整段动效或用户审美认可。未在全新依赖安装环境复验构建。

## 官网内个人页

个人页唯一维护源为 `client/public/people/<slug>/`（`zaoqu-liu`、`yushuai-wu`、`ronghao-chen`、`mingyang-yan`）。`scripts/build-founder-profile.mjs` 导出唯一复制/返回链接适配函数，供 v32（及历史 v29、v25）正式构建与隔离预览使用；直接运行脚本只生成 `docs/people/`。历史 21/22 构建显式调用该函数生成各自预览链接，不再隐式写生产。v32 的团队卡片站内链接由 `version-32/content.js` 的成员记录（`page: '/people/<slug>/'`）加 `?lang=<en|zh>&theme=light` 决定；`build-32` 会检查每个 `/people/<slug>` 都有对应源。源站文案、布局、动效及原 `zaoqu-liu.github.io` 仓库保持不动。

## 后续维护

v32 为现行生产版本（发布后；此前为 v29，PR #17 上线，PR #18 完成无损提速与广州 K8s 部署接入）。日常更新流程：
1. 修改 `artifacts/ui-prototypes/version-32/` 源码（文案与人员在 `content.js`；若改了中文文案或人员中文名，先运行 `node artifacts/ui-prototypes/version-32/tools/make-cjk-subset.mjs` 更新中文字体子集及其字符清单）；
2. 运行 `pnpm build:site:preview` 看构建器的违规与自检报告，核验中英文与多视口表现（见「第 32 版」）；确认后运行 `pnpm build:site` 生成 `docs/`；
3. 通过语义分支创建 PR 合并入 `main` 同步更新 GitHub Pages 与 Vercel，再手动运行 `pnpm deploy:k8s` 滚动更新广州 K8s 与网关本地静态热备（前提与环境变量见「第 32 版」的发布一节）。
后续设计修改仍须遵守 [AGENTS.md](AGENTS.md)；回退发布通过 revert 对应合并提交并重新执行 `pnpm deploy:k8s`，不运行旧构建器覆盖生产（历史构建器已拒绝 `--production`）。
