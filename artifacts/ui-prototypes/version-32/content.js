/* πAI Lab website: the data and the copy every page shares. Classic script, defines window.PIAI.
   English is the default; Chinese is shown only with ?lang=zh. Facts come from the lab's own public pages and materials.
   Rules: no follower counts, no invented posts, no links to globalview or Hugging Face.
   Asset paths are written in full ('assets/...') so they can be found and rewritten mechanically. */
(function () {
  var brand = {
    name: 'πAI Lab',
    symbolViewBox: '0 0 1024 672',
    // The symbol's path ("wingmark", one closed contour). The visible shape spans x 64..960, y 69..603 inside the 1024x672 canvas
    // (centre 512, 336), about 896 x 534. Use this to rasterise or sample points for particle work: new Path2D(PIAI.brand.symbolPath).
    symbolBox: { x: 64, y: 69, w: 896, h: 534 },
    symbolPath: 'M512.0000,221.4873 C492.0865,221.4873 477.6153,238.8859 471.6615,257.0779 C465.2663,276.6182 468.6980,297.0738 469.7181,317.5859 C471.6879,357.1948 464.6657,397.0146 446.7297,432.3785 C438.6010,448.4056 428.2306,463.5175 412.5152,472.5522 C411.0351,473.4031 409.5076,474.2001 407.8721,474.4573 C404.2538,475.0264 400.1071,472.9533 397.1976,470.6356 C395.7009,469.4433 394.5315,468.1863 393.6503,466.5790 C391.9934,463.5570 391.3552,459.2965 392.3140,455.8663 C392.8237,454.0428 393.7847,452.4538 394.7547,450.8484 C399.1737,443.5347 403.7794,435.8781 407.4334,427.8906 C423.9520,391.7805 421.0174,348.9061 405.4008,312.8068 C389.7842,276.7074 361.4856,247.3829 330.3215,222.9538 C299.1575,198.5248 265.1281,178.9911 231.6158,158.1027 C198.1034,137.2143 165.1082,114.9712 139.2001,84.8177 C135.5912,80.6174 132.1198,76.2637 127.2905,73.6607 C124.3139,72.0562 120.8213,71.1169 117.3719,70.4282 C111.6238,69.2804 105.9957,68.8285 100.7953,69.7538 C99.1202,70.0519 97.4894,70.4929 95.8230,71.1174 C91.7293,72.6517 87.4203,75.2938 83.7733,78.2987 C68.5552,90.8373 64.8625,109.6928 64.1505,128.4203 C62.6433,168.0595 74.4895,207.1253 94.8858,240.9978 C115.2821,274.8703 144.2285,303.5495 178.3745,322.8176 C212.5206,342.0857 251.8663,351.9428 285.9198,372.2018 C316.2564,390.2496 342.3930,416.5524 348.1119,452.7725 C348.8126,457.2103 349.2067,461.7970 349.4552,466.0676 C349.6731,469.8116 349.7790,473.3126 350.0241,476.9326 C350.5765,485.0871 351.8357,493.8454 354.1471,502.1327 C361.5330,528.6135 379.6623,550.2847 401.4697,566.6049 C433.1313,590.2999 472.5462,602.7152 512.0000,602.7152 C551.4538,602.7152 590.8687,590.2999 622.5303,566.6049 C644.3377,550.2847 662.4670,528.6135 669.8529,502.1327 C672.1643,493.8454 673.4235,485.0871 673.9759,476.9326 C674.2210,473.3126 674.3269,469.8116 674.5448,466.0676 C674.7933,461.7970 675.1874,457.2103 675.8881,452.7725 C681.6070,416.5524 707.7436,390.2496 738.0802,372.2018 C772.1337,351.9428 811.4794,342.0857 845.6255,322.8176 C879.7715,303.5495 908.7179,274.8703 929.1142,240.9978 C949.5105,207.1253 961.3567,168.0595 959.8495,128.4203 C959.1375,109.6928 955.4448,90.8373 940.2267,78.2987 C936.5797,75.2938 932.2707,72.6517 928.1770,71.1174 C926.5106,70.4929 924.8798,70.0519 923.2047,69.7538 C918.0043,68.8285 912.3762,69.2804 906.6281,70.4282 C903.1787,71.1169 899.6861,72.0562 896.7095,73.6607 C891.8802,76.2637 888.4088,80.6174 884.7999,84.8177 C858.8918,114.9712 825.8966,137.2143 792.3842,158.1027 C758.8719,178.9911 724.8425,198.5248 693.6785,222.9538 C662.5144,247.3829 634.2158,276.7074 618.5992,312.8068 C602.9826,348.9061 600.0480,391.7805 616.5666,427.8906 C620.2206,435.8781 624.8263,443.5347 629.2453,450.8484 C630.2153,452.4538 631.1763,454.0428 631.6860,455.8663 C632.6448,459.2965 632.0066,463.5570 630.3497,466.5790 C629.4685,468.1863 628.2991,469.4433 626.8024,470.6356 C623.8929,472.9533 619.7462,475.0264 616.1279,474.4573 C614.4924,474.2001 612.9649,473.4031 611.4848,472.5522 C595.7694,463.5175 585.3990,448.4056 577.2703,432.3785 C559.3343,397.0146 552.3121,357.1948 554.2819,317.5859 C555.3020,297.0738 558.7337,276.6182 552.3385,257.0779 C546.3847,238.8859 531.9135,221.4873 512.0000,221.4873 Z'
  };

  /* ---- Language table. Every string the pages show exists ONCE, here, as an {en, zh} pair built by L(en, zh).
     English is the default; Chinese shows only when the URL carries ?lang=zh. Pages never hold a copy of any string: they ask PIAI.t(key) for
     interface strings and PIAI.tr(field) for the fields of the records below (site.js).
     Markup in a Chinese string: ⟦x⟧ is a run that stays English (the name of a product, a paper, the lab): it is rendered with lang="en";
     ⟪x⟫ is a phrase that must not break across lines (a name, a title); \n is a chosen line break.
     Chinese typography: a space between Chinese and Latin letters or digits (as on the live site); no terminal punctuation on a standalone
     heading or one-line description; 「」 for quotations and 《》 for the title of an article. ---- */
  function L(en, zh) { return { en: en, zh: zh }; }

  var ui = {
    /* ---- document titles and descriptions ---- */
    'meta.home.title': L('πAI Lab · Scaling Discovery', 'πAI Lab · Scaling Discovery'),
    'meta.home.desc': L('πAI Lab’s mission is Scaling Discovery: to build a system in which scientific discovery iterates autonomously and advances by leaps, and to make major original discoveries at the frontier of science, especially in biomedicine',
                        'πAI Lab 以 Scaling Discovery 为使命，致力构筑科学发现自主迭代的跃迁体系，在科学前沿，尤其是生物医学领域，做出重大原创发现'),
    'meta.work.title': L('Work · πAI Lab', '作品 · πAI Lab'),
    'meta.work.desc': L('The products πAI Lab has built and put to use: SailX, OmniKnowledge, OmniScholar, AI4S News and Beember.',
                        'πAI Lab 已建成并投入使用的产品：SailX、OmniKnowledge、OmniScholar、AI4S News 与 Beember'),
    'meta.news.title': L('News · πAI Lab', '动态 · πAI Lab'),
    'meta.news.desc': L('Releases, articles and papers from πAI Lab.', 'πAI Lab 的发布、文章与论文'),
    'meta.blog.title': L('Blog · πAI Lab', '博客 · πAI Lab'),
    'meta.blog.desc': L('Technical write-ups from πAI Lab’s engineering and research.', 'πAI Lab 工程与研究的技术文章'),
    'meta.team.title': L('Team · πAI Lab', '团队 · πAI Lab'),
    'meta.team.desc': L('The people behind πAI Lab: the founder, team members and collaborators.', 'πAI Lab 的创始人、团队成员与合作者'),

    /* ---- navigation and chrome ---- */
    'meta.view.title': L('View · πAI Lab', '一览 · πAI Lab'),
    'meta.view.desc': L('Where in the world people are using πAI Lab', '世界各地谁在使用 πAI Lab'),
    'nav.home': L('Home', '首页'), 'nav.work': L('Work', '作品'), 'nav.news': L('News', '动态'), 'nav.blog': L('Blog', '博客'), 'nav.team': L('Team', '团队'), 'nav.view': L('View', '一览'),
    'nav.contact': L('Contact', '联系'),
    'nav.skip': L('Skip to content', '跳至正文'),
    'nav.brand': L('πAI Lab home', 'πAI Lab 首页'),
    'nav.main': L('Main navigation', '主导航'),
    'nav.open': L('Open navigation', '打开导航'),
    'nav.close': L('Close navigation', '关闭导航'),
    'nav.menu': L('Menu', '菜单'),
    'nav.menuNav': L('Menu navigation', '菜单导航'),
    'lang.text': L('中文', 'EN'),               // the switch names the language it leads to
    'lang.label': L('切换至中文', 'Switch to English'),
    'lang.code': L('zh-CN', 'en'),
    'link.newTab': L(' (opens in a new tab)', '（新窗口打开）'),
    'link.newTabCn': L(' (in Chinese, opens in a new tab)', '（新窗口打开）'),   // a link that leads to a Chinese-only page
    'link.news': L('Releases and papers are in News', '发布与论文见「动态」'),
    'list.sep': L(', ', '，'),
    'foot.social': L('πAI Lab on social media', 'πAI Lab 官方账号'),
    'foot.scan': L('Scan to follow', '扫码关注'),
    'foot.qr': L('{name}, {handle}, show QR code', '{name}，{handle}，显示二维码'),

    /* ---- home ---- */
    'hero.explore': L('Explore our research', '了解研究'),
    'hero.work': L('See our work', '查看作品'),
    'sec.mission': L('Mission', '使命'),
    'sec.layers': L('The three layers', '三层体系'),
    'mission.art': L('The πAI Lab symbol, formed by fine points that rise from a disc above a ceramic dish',
                     'πAI Lab 标志：细密的点从陶瓷盘上方的圆盘升起，汇聚成形'),
    'layers.h': L('Every study raises the starting point of the next', '每一项研究，都在⟪抬高⟫下一项研究的起点'),
    'layers.fig': L('Three levitating tiers of a precision instrument on one axis. At the base, infrastructure: a ring of ordered data blocks. In the middle, world models: a sphere with a living core inside orbiting rings. On top, research agents: small bright bodies on changing orbits. A beam of light rises through the axis (built on) and pulses of light spiral back down the outside to the base (results flow back).',
                    '精密仪器的三层悬浮结构，同轴叠放。底层为基础设施：一圈有序排列的数据块。中层为世界模型：球体内有一颗跳动的核心，外绕旋转的环。顶层为科研智能体：沿变化轨道运行的明亮小球。一束光沿轴线上升（层层依托），光的脉冲沿外侧螺旋而下，回到底层（成果回流）。'),

    /* ---- work ---- */
    'work.lede': L('What we have built and put to use', '已建成并投入使用的工作'),
    'work.open': L('Open {name}', '打开 {name}'),
    'work.more': L('More products', '更多产品'),
    'work.inside': L('Inside the lab', '实验室内部'),
    'work.used': L('Used within {name}', '在 {name} 内部使用'),

    /* ---- news ---- */
    'news.lede': L('Releases, articles and papers', '发布、文章与论文'),
    'news.filter': L('Filter by type', '按类型筛选'),
    'news.all': L('All', '全部'), 'news.releases': L('Releases', '发布'), 'news.articles': L('Articles', '文章'), 'news.papers': L('Papers', '论文'),
    'kind.release': L('Release', '发布'), 'kind.article': L('Article', '文章'), 'kind.paper': L('Paper', '论文'), 'kind.event': L('Conference', '会议'), 'kind.founding': L('', ''),
    'news.items': L('{n} items', '{n} 项'),
    'news.item': L('{n} item', '{n} 项'),
    'news.empty': L('Nothing here yet', '暂无内容'),
    'news.back': L('All news', '全部动态'),
    'article.yes': L('Yes', '有'),
    'article.no': L('No', '没有'),
    'news.read': L('Read the article', '阅读全文'),
    'news.more': L('Read more', '了解更多'),
    'news.film': L('Watch the film', '观看宣传片'),
    'news.filmBack': L('Back to the figure', '返回配图'),

    /* ---- team ---- */
    'team.lede': L('The people behind πAI Lab, part of the International Academy of Phronesis Medicine (Guangdong) and led by Fuchu He, President of the Academy and Academician of the Chinese Academy of Sciences',
                   '⟦πAI Lab⟧ 的团队，隶属⟪广东智慧医学国际研究院⟫，由⟪研究院院长⟫、⟪中国科学院院士⟫⟪贺福初⟫领衔'),
    'team.bio': L('Principal Investigator at the International Academy of Phronesis Medicine (Guangdong). Founded πAI Lab, whose mission is Scaling Discovery.',
                  '⟪广东智慧医学国际研究院⟫课题组负责人（PI），创立 ⟦πAI Lab⟧，以 ⟦Scaling Discovery⟧ 为使命。'),
    'team.personal': L('Personal website', '个人主页'),
    'team.portrait': L('Portrait of {name}', '{name}的肖像'),
    'team.members': L('Members', '成员'),
    'team.collab': L('Collaborators', '合作者'),

    /* ---- blog ---- */
    'blog.tags': L('Topics', '话题')
  };

  /* ---- Work: five products. Order: SailX first. Do not imply a product belongs to one of the three layers. Product names stay English. ---- */
  var products = [
    { id: 'sailx', name: 'SailX', host: 'sailx.piailab.cn', url: 'https://sailx.piailab.cn',
      line: L('A research workbench where an AI agent reads, analyses and searches the literature with you', '装在电脑上的 AI 智能体科研工作台'),
      icon: 'assets/products/sailx.svg', iconKind: 'glyph', iconFlat: 'assets/products/sailx-logo-flat.svg' },
    { id: 'omniknowledge', name: 'OmniKnowledge', host: 'omniknowledge.piailab.cn', url: 'https://omniknowledge.piailab.cn',
      line: L('A unified Science-Ready knowledge foundation for papers and patents, searchable and traceable to the original text', '论文与专利的 ⟦Science-Ready⟧ ⟪统一知识底座⟫，可检索，可回到原文'),
      icon: 'assets/products/omniknowledge.svg', iconKind: 'glyph' },
    { id: 'omnischolar', name: 'OmniScholar', host: 'omnischolar.piailab.cn', url: 'https://omnischolar.piailab.cn',
      line: L('Scholarly question answering for researchers', '面向科研人员的学术问答'),
      icon: 'assets/products/omnischolar.svg', iconKind: 'tile' },
    { id: 'ai4snews', name: 'AI4S News', host: 'ai4snews.piailab.cn', url: 'https://ai4snews.piailab.cn',
      line: L('Source-traceable bilingual news on AI and AI for Science', 'AI 与科学智能前沿的可溯源双语资讯'),
      icon: 'assets/products/ai4snews.svg', iconKind: 'glyph' },
    { id: 'beember', name: 'Beember', host: null, url: null,           // no public page: show name and line, no outbound link
      line: L('Collaboration for research teams', '科研团队的协作空间'),
      icon: 'assets/products/beember.svg', iconKind: 'glyph' }
  ];

  /* ---- News: one list, newest first. kind: release | article | paper | event | founding. Filters: release, article, paper only; a founding entry carries no label.
     Titles and summaries name no individual (founder, 2026-12-14).
     Papers carry no exact date (date null, year 2026); they follow the dated items of their year. zhOnly: the link leads to a Chinese-only page.
     photo: the image is a full picture and fills its half of the card (otherwise white paper that melts into the card).
     page: the article is on this site (/news/<id>/, its text in articles.js) and the entry opens it; url: the entry leads elsewhere. ---- */
  var news = [
    { id: 'ecdd', kind: 'paper', date: '2026-12-30', year: 2026, page: '/news/ecdd/',
      title: L('πAI Lab, Yale, ETH Zurich and others introduce ECDD, training medical AI to judge by the image evidence', '⟦πAI Lab⟧ 与耶鲁、⟪苏黎世联邦理工⟫⟪等提出 ⟦ECDD⟧，⟫⟪让医学 ⟦AI⟧⟫ ⟪根据影像证据⟫⟪调整判断⟫'),
      summary: L('A small model trained with ECDD keeps its accuracy on retinal photographs and depends far more on the region that contains the lesion', '在眼底照片问答中，小模型的准确率⟪几乎不变⟫，作答时更依赖病灶所在区域的图像信息'),
      image: 'assets/news/ecdd-cover.jpg', imageW: 1600, imageH: 900,
      imageAlt: L('The same retinal photograph before and after the circled region is covered', '同一张眼底照片，圈内区域遮挡前后的对照') },
    { id: 'sailx-release', kind: 'release', date: '2026-12-29', year: 2026, product: 'sailx',
      title: L('SailX 0.5.1 released', '⟦SailX 0.5.1⟧ 发布'),
      summary: L('The desktop AI agent for scientific research, now available to download', '装在电脑上的 AI 智能体科研工作台，现可下载'),
      url: 'https://sailx.piailab.cn' },
    { id: 'ai4s-news', kind: 'article', date: '2026-12-23', year: 2026, page: '/news/ai4s-news/', product: 'ai4snews', photo: true,
      title: L('AI4S News: following new work in AI and scientific research', '⟪⟦AI4S News⟧：⟫⟪追踪 ⟦AI⟧⟫ ⟪与科学研究的⟫⟪新进展⟫'),
      summary: L('What the site follows each day, how a report is written and how to track a field', '每天追踪哪些消息，一篇报道⟪怎样写成⟫，如何跟踪自己关心的方向'),
      image: 'assets/news/ai4snews-cover.jpg', imageW: 1600, imageH: 900,
      imageAlt: L('The blue bird of AI4S News above a dome, surrounded by objects that stand for the fields of science', '⟦AI4S News⟧ 的蓝色小鸟立于穹顶之上，四周是代表各科学领域的物件') },
    { id: 'omnifigure', kind: 'paper', date: '2026-12-16', year: 2026, title: L('OmniFigure accepted to ICLR 2027', '⟦OmniFigure⟧ 被 ⟦ICLR 2027⟧ 接收'),
      summary: L('A unified representation for data visualization', '数据可视化的统一表征'), url: null },
    { id: 'omniknowledge-conference', kind: 'event', date: '2026-12-11', year: 2026, product: 'omniknowledge',
      title: L('OmniKnowledge presented at the 7th Biomanufacturing Industry Conference', '⟦OmniKnowledge⟧ 亮相\n⟪第七届⟫⟪生物制造产业大会⟫'),
      summary: L('Presented by the lab at the conference in Shenzhen', '实验室在深圳大会上作⟪专题介绍⟫'),
      url: 'https://www.stdaily.com/web/gdxw/2026-12/11/content_628613.html', zhOnly: true, urlLabel: L('Conference report', '《科技日报》大会报道'),   // Science and Technology Daily, 2026-12-11
      image: 'assets/news/conf-2026-12-11.jpg', imageW: 1600, imageH: 900,   // title slide of the conference talk, speaker line removed
      imageAlt: L('Title slide of the conference talk on OmniKnowledge', '⟦OmniKnowledge⟧ 大会报告首页') },
    { id: 'omniknowledge', kind: 'release', date: '2026-12-01', year: 2026, featured: true,
      title: L('OmniKnowledge released: a unified Science-Ready knowledge foundation for scientific intelligence', '⟪⟦OmniKnowledge⟧：⟫⟪为科学智能而建的⟫ ⟪⟦Science-Ready⟧⟫ ⟪统一知识底座⟫'),
      summary: L('Papers and patents, searchable and traceable to the original text', '论文与专利可检索，可回到原文'),
      page: '/news/omniknowledge/',
      product: 'omniknowledge',
      image: 'assets/news/omniknowledge-hero.jpg', imageW: 1600, imageH: 900,
      imageAlt: L('OmniKnowledge: a tray of documents whose highlighted passages connect to a network of knowledge', 'OmniKnowledge：一叠文献中的高亮段落与知识网络相连'),
      // the film of 2026-12-06 (conference cut), 720p; each language page plays its own version
      film: { src: L('assets/news/ok-film-en.mp4', 'assets/news/ok-film-zh.mp4'), duration: L('57 s', '57 秒'), label: L('OmniKnowledge film, 57 seconds', 'OmniKnowledge 宣传片，时长 57 秒') } },
    { id: 'scaling-discovery', kind: 'article', date: '2026-11-28', year: 2026,
      title: L('πAI Lab: Scaling Discovery', '⟦πAI Lab⟧：⟦Scaling Discovery⟧'),
      summary: L('The lab’s opening article', '实验室的开篇文章'),
      page: '/news/scaling-discovery/',
      image: L('assets/news/scaling-discovery-figure.jpg', 'assets/news/scaling-discovery-figure.jpg'), imageW: 1600, imageH: 805,
      imageAlt: L('Scaling Discovery: research agents, a biomedical world model and infrastructure as three layers, with results flowing back',
                  '⟦Scaling Discovery⟧：科研智能体、生物医学世界模型与基础设施三层贯通，成果回流体系') },
    { id: 'ai4snews-release', kind: 'release', date: '2026-09-15', year: 2026, title: L('AI4S News released', '⟦AI4S News⟧ 发布'), url: 'https://ai4snews.piailab.cn', product: 'ai4snews' },
    { id: 'lab-founded', kind: 'founding', date: '2026-09', year: 2026, title: L('πAI Lab founded', '⟦πAI Lab⟧ 成立'), url: null },   // month only: no exact day is on record
    // Papers: venue text as the lab’s own paper posts state it. No dates, no numbers. Venue and paper names stay English.
    { id: 'knowmebenchv2', kind: 'paper', date: null, year: 2026, venue: 'EMNLP 2026', title: L('KnowMeBenchV2', '⟦KnowMeBenchV2⟧'),
      summary: L('A benchmark built on long personal video logs: whether an agent can come to know a person across many encounters, stay grounded in evidence, and decline to answer when the evidence is thin',
                 '以长时个人视频日志构建的评测：⟪智能体⟫能否在多次相处中了解一个人，始终以证据为依据，并在证据不足时拒绝作答'), url: null },
    { id: 'livecannbench', kind: 'paper', date: null, year: 2026, venue: 'Findings of ACL 2026', title: L('LiveCANNBench', '⟦LiveCANNBench⟧'),
      summary: L('A benchmark of real engineering tasks that tests AI coding agents on the Huawei Ascend CANN software stack',
                 '以真实工程任务，检验 AI 编程⟪智能体⟫在华为昇腾 ⟦CANN⟧ 软件栈上的表现'),
      url: 'https://github.com/sijieaaa/LiveCANNBench', urlLabel: L('GitHub', 'GitHub') }
  ];

  /* ---- Team. The English name is always kept: Chinese pages show the Chinese name with the English one as a small alias. ---- */
  var team = [
    { id: 'zaoqu-liu', name: L('Zaoqu Liu', '刘灶渠'), role: L('Founder & Lead', '创始人'), title: L('Biomedical Multimodal Large Model Scientist', '生物医学多模态大模型科学家'), lead: true,
      photo: 'assets/team/zaoqu-liu.webp', page: '/people/zaoqu-liu/' },
    { id: 'ronghao-chen', name: L('Ronghao Chen', '陈镕浩'), role: L('AI Agent Systems Architect', 'AI 智能体系统架构师'), photo: 'assets/team/ronghao-chen.webp', page: '/people/ronghao-chen/' },
    { id: 'yushuai-wu', name: L('Yushuai Wu', '吴俣帅'), role: L('Researcher', '研究员'), photo: 'assets/team/yushuai-wu.webp', page: '/people/yushuai-wu/' },
    { id: 'jingkuan-yang', name: L('Jingkuan Yang', '杨靖宽'), role: L('Knowledge Discovery AI Engineer', '知识发现 AI 工程师'), photo: 'assets/team/jingkuan-yang.webp' },
    { id: 'zhihao-xu', name: L('Zhihao Xu', '徐志豪'), role: L('Knowledge Discovery AI Engineer', '知识发现 AI 工程师'), photo: 'assets/team/zhihao-xu.webp' },
    { id: 'mingyang-yan', name: L('Mingyang Yan', '闫明阳'), role: L('AI Product & Full-Stack Engineer', 'AI 产品与全栈工程师'), photo: 'assets/team/mingyang-yan.webp', page: '/people/mingyang-yan/' },
    { id: 'qiuran-ren', name: L('Qiuran Ren', '任秋燃'), role: L('AI Algorithms & Backend Engineer', 'AI 算法与后端工程师'), photo: 'assets/team/qiuran-ren.webp' },
    { id: 'wenjun-li', name: L('Wenjun Li', '李文俊'), role: L('AI Platform Engineer', 'AI 平台工程师'), photo: 'assets/team/wenjun-li.webp' },
    { id: 'rongfeng-zheng', name: L('Rongfeng Zheng', '郑蓉锋'), role: L('Knowledge Discovery AI Engineer', '知识发现 AI 工程师'), photo: 'assets/team/rongfeng-zheng.webp' },
    { id: 'kezhao-lai', name: L('Kezhao Lai', '赖柯兆'), role: L('Scientific Data Intern', '科学数据实习生'), photo: 'assets/team/kezhao-lai.webp' },   // role given by the founder 2026-12-07
    { id: 'yuhang-zhang', name: L('Yuhang Zhang', '张宇航'), role: L('Scientific Data Intern', '科学数据实习生'), photo: 'assets/team/yuhang-zhang.webp' }   // portrait restyled from his own photo to the team style (2026-12-07)
  ];
  // Fuchu He has no card: he is named once, in the Team page lede (team.html).

  var collaborators = [
    { id: 'jingping-liu', name: L('Jingping Liu', '刘井平'), affiliation: L('Associate Professor, Sun Yat-sen University', '中山大学副教授'), photo: 'assets/collab/jingping-liu.webp' },
    { id: 'huacan-wang', name: L('Huacan Wang', '汪华灿'), affiliation: L('AI Agent Algorithm Lead, Midea AI Research', '美的 AI 研究院 AI Agent ⟪算法负责人⟫'), photo: 'assets/collab/huacan-wang.webp' },
    { id: 'shuo-zhang', name: L('Shuo Zhang', '张硕'), affiliation: null, photo: 'assets/collab/shuo-zhang.png' },
    { id: 'yifan-zhou', name: L('Yifan Zhou', '周奕帆'), affiliation: L('Master’s Student, Shanghai Jiao Tong University', '上海交通大学⟪硕士生⟫'), photo: 'assets/collab/yifan-zhou.webp' },
    { id: 'tingyu-wu', name: L('Tingyu Wu', '吴挺俣'), affiliation: L('Master’s Student, Institute of Computing Technology, Chinese Academy of Sciences', '中国科学院⟪计算技术研究所⟫⟪硕士生⟫'), photo: 'assets/collab/tingyu-wu.webp' },
    { id: 'guangyu-cao', name: L('Guangyu Cao', '曹广雨'), affiliation: L('Master’s Student, Institute of Automation, Chinese Academy of Sciences', '中国科学院⟪自动化研究所⟫⟪硕士生⟫'), photo: 'assets/collab/guangyu-cao.webp' }
  ];

  /* ---- Social entrances (no follower counts). Order is the order of the footer bar. Handles are account names and stay as they are. ---- */
  var social = [
    { id: 'wechat', label: L('WeChat', '微信公众号'), handle: 'PiAI-Lab', url: null, qr: 'assets/social/wechat-qr.jpg', qrAlt: L('QR code of the WeChat official account PiAI-Lab', '微信公众号 PiAI-Lab 的二维码') },
    { id: 'xiaohongshu', label: L('Xiaohongshu', '小红书'), handle: 'PiAI Lab', url: 'https://www.xiaohongshu.com/user/profile/6af52fdc000000000500c404', qr: 'assets/social/xiaohongshu-qr.png', qrAlt: L('QR code of the Xiaohongshu account PiAI Lab', '小红书账号 PiAI Lab 的二维码') },
    { id: 'x', label: L('X', 'X'), handle: '@piailab', url: 'https://x.com/piailab' },
    { id: 'github', label: L('GitHub', 'GitHub'), handle: 'piai-lab', url: 'https://github.com/piai-lab' }
  ];

  var institute = {
    name: 'πAI Lab',
    line: L('Founded in September 2026 · Part of the International Academy of Phronesis Medicine (Guangdong)', '成立于 2026 年 9 月 · 隶属广东智慧医学国际研究院'),
    email: 'liuzaoqu@163.com',
    icp: { number: '粤ICP备2026125776号-2', url: 'https://beian.miit.gov.cn/' }
  };

  /* ---- Fixed copy for the home page (do not reword) ---- */
  var copy = {
    mission: L('πAI Lab builds upon the π-HuB (The Proteomic Navigator of the Human Body) international big science programme. With the mission of Scaling Discovery, it constructs a coherent three-layer scientific intelligence system of infrastructure, world models and research agents, fostering an autonomously accumulating discovery loop to explore the paradigm for scaling scientific discovery.',
               '⟦πAI Lab⟧ 依托人体蛋白质组导航（⟦π-HuB⟧）国际大科学计划，以 ⟦Scaling Discovery⟧ 为使命，构建基础设施、世界模型、⟪科研智能体⟫⟪三层贯通⟫的科学智能体系，形成自主积累的⟪发现闭环⟫，探索⟪科学发现⟫的⟪规模化⟫范式。'),
    missionPhone: L('πAI Lab embraces Scaling Discovery as its mission, constructing a leap system for autonomously iterative scientific discovery.',   // use at <= 600px
                    '⟦πAI Lab⟧ 以 ⟪⟦Scaling Discovery⟧⟫ ⟪为使命⟫，致力于构筑⟪科学发现⟫自主迭代的⟪跃迁⟫体系'),
    layers: [   // top to bottom
      { id: 'agents', name: L('Research agents', '科研智能体'), text: L('Build on infrastructure and models to carry out research independently', '依托基础设施与⟪模型⟫，独立开展研究') },
      { id: 'models', name: L('World models', '世界模型'), text: L('Learn how natural and living systems work', '学习自然与生命系统的运行规律') },
      { id: 'infra', name: L('Infrastructure', '基础设施'), text: L('Makes scientific resources usable, trustworthy and cumulative for agents', '使科学资源对智能体可用、可信、可积累') }
    ]
  };

  var nav = [
    { id: 'home', key: 'nav.home', href: 'index.html' },
    { id: 'work', key: 'nav.work', href: 'work.html' },
    { id: 'news', key: 'nav.news', href: 'news.html' },
    { id: 'blog', key: 'nav.blog', href: 'blog.html' },
    { id: 'team', key: 'nav.team', href: 'team.html' },
    { id: 'view', key: 'nav.view', href: '/view/' }
  ];

  window.PIAI = {
    L: L, ui: ui,
    brand: brand, nav: nav, products: products, news: news,
    // Technical write-ups, newest first, read as a feed: the newest is the lead card. Only real documents, as their own files state them.
    // url opens the document in the reader's language; alt is the small link to the other language. An entry not yet public has a status and no url.
    // Each card carries one figure from the document itself (cropped from the PDF; the OmniKnowledge figure is labelled in English in both versions).
    blog: [{
      id: 'ai4snews-report', kind: L('Technical report', '技术报告'), month: '2026-12', product: 'ai4snews',
      title: L('AI4S News: A\u00a0Source-Traceable Bilingual News System for AI and AI for Science', '⟦AI4S News⟧：面向 AI 与⟪科学智能前沿的⟫⟪可溯源双语资讯系统⟫'),   // the 2026-12-05 title; the PDF cover (v1.1) still carries the earlier one
      summary: L('How AI4S News traces each report to its original source, checks every report the same way before publication, and answers questions only from what it has published',
                 '介绍 ⟦AI4S News⟧ 如何把每篇报道⟪追溯到原始来源⟫、⟪发布前统一核验⟫，并只依据已发布的报道回答问题'),
      url: L('https://ai4snews.piailab.cn/static/technical-report/AI4S-News-Technical-Report-EN.pdf', 'https://ai4snews.piailab.cn/static/technical-report/AI4S-News-Technical-Report-ZH.pdf'),
      alt: L({ label: '中文版', lang: 'zh-CN', url: 'https://ai4snews.piailab.cn/static/technical-report/AI4S-News-Technical-Report-ZH.pdf' },
             { label: 'English', lang: 'en', url: 'https://ai4snews.piailab.cn/static/technical-report/AI4S-News-Technical-Report-EN.pdf' }),
      image: L('assets/blog/ai4snews-overview-en.webp', 'assets/blog/ai4snews-overview-zh.webp'), imageW: 1600, imageH: 860,   // Figure 1 of the report (v1.1), each language its own
      imageAlt: L('Figure 1 of the report, an overview of AI4S News: the sources of seven content types on the left, the editorial pipeline in the middle, and the entry points for readers and agents on the right',
                  '报告图 1，⟦AI4S News⟧ 系统总览：左侧是七类内容的来源，中间是编辑链路，右侧是读者与智能体的入口'),
      tags: L(['type-aware provenance', 'span-anchored verification', 'grounded Q&A', 'bilingual'], ['按内容类型溯源', '全站统一核验', '站内受控问答', '中英双语'])   // from the report's own subtitle
    }, {
      id: 'omniknowledge-paper', kind: L('Technical paper', '技术论文'), month: '2026-11', product: 'omniknowledge',
      title: L('OmniKnowledge: A Unified Science-Ready Knowledge Foundation for Scientific Intelligence', '⟦OmniKnowledge⟧：⟪为科学智能而建的⟫ ⟦Science-Ready⟧ ⟪统一知识底座⟫'),   // the 2026-12-05 title
      summary: L('πAI Lab introduces OmniKnowledge, which organizes papers and patents so that agents and researchers can search, read and cite them, with open-access full text traceable to the original paragraph. Free to use.',
                 '⟦πAI Lab⟧ 推出 ⟦OmniKnowledge⟧，把论文与专利组织为可检索、可通读、可引证的知识体系，开放获取的全文可回到原文段落。现已免费开放。'),
      status: L('Coming soon on arXiv', '即将发布（arXiv 筹备中）'),   // wording of omniknowledge.piailab.cn; no public PDF until then
      image: 'assets/blog/omniknowledge-architecture.webp', imageW: 1600, imageH: 1310,   // Figure 1-1 of the paper (2026-11-29 version)
      imageAlt: L('Figure 1-1 of the paper, the overall architecture of OmniKnowledge: offline construction, a storage layer with an index store and a truth store, online serving, and interfaces for researchers and agents',
                  '论文图 1-1，⟦OmniKnowledge⟧ 系统总体架构：离线构建、由索引库与原文库组成的存储层、在线服务，以及面向研究者与智能体的接口'),
      tags: L(['Science-Ready', 'papers and patents', 'traceable evidence', 'MCP tools'], ['Science-Ready', '论文与专利', '可溯源证据', 'MCP 工具'])   // from the approved card title (the wording of omniknowledge.piailab.cn) and Figure 1-1
    }],
    team: team, collaborators: collaborators, social: social, institute: institute, copy: copy
  };
})();
