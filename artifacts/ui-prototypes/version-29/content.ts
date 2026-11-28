// v29 copy. Source of tone and claims: the approved debut post (首篇推文.md, 2026-11-28 final wording).
// Facts beyond the post: solvinglab-kb pages (works, papers) and the repository AGENTS.md (people, links).
// English is the default language; Chinese is the switch (?lang=zh).
// Markup inside strings: '|' separates phrases that must not break internally, '\n' is a line break, **x** is bold.
// Standalone headings, slogans and one-sentence descriptions carry no terminal punctuation.
export type Lang = 'zh' | 'en';
export type L = Record<Lang, string>;

export const URLS = {
  omniknowledge: 'https://omniknowledge.piailab.cn/',
  omnischolar: 'https://omnischolar.piailab.cn/',
  ai4snews: 'https://ai4snews.piailab.cn/',
  euler: 'https://euler.piailab.cn/',
  heFuchu: 'https://www.pi-hub.org.cn/news/news/%2091',
  github: 'https://github.com/piai-lab',
  email: 'liuzaoqu@163.com',
  liveCANNBench: 'https://github.com/sijieaaa/LiveCANNBench',
  icp: 'https://beian.miit.gov.cn/',
};
// Website filing number for piailab.cn; shown in both languages, as on the live site since PR #12.
export const ICP = '粤ICP备2026125776号';

export const copy = {
  meta: {
    title: {zh: 'πAI Lab · Scaling Discovery', en: 'πAI Lab · Scaling Discovery'} as L,
    description: {
      zh: 'πAI Lab 以 Scaling Discovery 为使命，致力构筑科学发现自主迭代的跃迁体系，在科学前沿，尤其是生物医学领域，做出重大原创发现',
      en: 'πAI Lab’s mission is Scaling Discovery: to build a system in which scientific discovery iterates autonomously and advances by leaps, and to make major original discoveries at the frontier of science, especially in biomedicine',
    } as L,
  },
  nav: {
    research: {zh: '研究', en: 'Research'} as L,
    work: {zh: '作品', en: 'Work'} as L,
    news: {zh: '动态', en: 'News'} as L,
    team: {zh: '团队', en: 'Team'} as L,
    contact: {zh: '联系', en: 'Contact'} as L,
    home: {zh: 'πAI Lab 首页', en: 'πAI Lab home'} as L,
    main: {zh: '主导航', en: 'Main navigation'} as L,
    open: {zh: '打开导航', en: 'Open navigation'} as L,
    close: {zh: '关闭导航', en: 'Close navigation'} as L,
    skip: {zh: '跳至正文', en: 'Skip to content'} as L,
  },
  hero: {
    explore: {zh: '了解研究', en: 'Explore our research'} as L,
    work: {zh: '查看作品', en: 'See our work'} as L,
  },
  // The founder's four lines (2026-11-28), verbatim; English keeps one sentence over three lines.
  mission: {
    zh: ['πAI Lab 以 |Scaling Discovery 为使命', '致力构筑科学发现|自主迭代的跃迁体系', '在科学前沿，|尤其是生物医学领域，', '做出重大原创发现'],
    en: ['πAI Lab’s mission is Scaling Discovery', 'to build a system in which scientific discovery iterates autonomously and advances by leaps,', 'and to make major original discoveries at the frontier of science, especially in biomedicine'],
  } as Record<Lang, string[]>,
  research: {
    heading: {zh: '每一项研究，|都在抬高下一项研究的起点', en: 'Every study raises the starting point of the next'} as L,
    lede: {zh: 'πAI Lab 构建基础设施、模型、智能体|三层贯通的研究体系', en: 'πAI Lab builds a research system of three connected layers'} as L,
    label: {zh: '三层研究体系，自上而下', en: 'The three layers, top to bottom'} as L,
    // Top to bottom, as the glass plates stand in the picture.
    layers: [
      {name: {zh: '科研智能体', en: 'Research agents'} as L, text: {zh: '依托基础设施与模型，独立开展研究', en: 'Build on infrastructure and models to carry out research independently'} as L},
      {name: {zh: '模型', en: 'Models'} as L, text: {zh: '学习自然与生命系统的运行规律', en: 'Learn how natural and living systems work'} as L},
      {name: {zh: '基础设施', en: 'Infrastructure'} as L, text: {zh: '使科学资源对智能体可用、可信、可积累', en: 'Makes scientific resources usable, trustworthy and cumulative for agents'} as L},
    ],
  },
  work: {
    heading: {zh: '作品', en: 'Work'} as L,
    intro: {zh: '已经上线的工作', en: 'Now live'} as L,
    newTab: {zh: '新窗口打开', en: 'opens in a new tab'} as L,
    items: [
      {id: 'omniknowledge', name: 'OmniKnowledge', url: URLS.omniknowledge, tagline: {zh: '全球论文与专利全文检索', en: 'Full-text search across the world’s papers and patents'} as L},
      {id: 'omnischolar', name: 'OmniScholar', url: URLS.omnischolar, tagline: {zh: '面向科研人员的学术问答', en: 'Scholarly question answering for researchers'} as L},
      {id: 'ai4snews', name: 'AI4S News', url: URLS.ai4snews, tagline: {zh: '人工智能驱动科学研究的每日资讯', en: 'Daily news on AI for Science'} as L},
      {id: 'euler', name: 'Euler', url: URLS.euler, tagline: {zh: '科研团队的协作空间', en: 'Collaboration for research teams'} as L},
    ],
  },
  news: {
    heading: {zh: '动态', en: 'News'} as L,
    intro: {zh: '论文与大事记', en: 'Papers and milestones'} as L,
    paper: {zh: '论文', en: 'Paper'} as L,
    milestone: {zh: '大事记', en: 'Milestone'} as L,
    previous: {zh: '上一组', en: 'Previous'} as L,
    next: {zh: '下一组', en: 'Next'} as L,
    label: {zh: '动态，可左右滑动', en: 'News, scroll sideways'} as L,
    // Newest first. A tile shows its date (milestones) or venue (papers) and its title, nothing else.
    items: [
      {kind: 'milestone', date: '2026-10-10', title: {zh: 'OmniKnowledge 发布', en: 'OmniKnowledge released'} as L, url: URLS.omniknowledge},
      {kind: 'paper', venue: 'EMNLP 2026', title: {zh: 'KnowMeBenchV2', en: 'KnowMeBenchV2'} as L},
      {kind: 'paper', venue: 'Findings of ACL 2026', title: {zh: 'LiveCANNBench', en: 'LiveCANNBench'} as L, url: URLS.liveCANNBench},
      {kind: 'paper', title: {zh: '证据条件依赖蒸馏 ECDD', en: 'ECDD'} as L},
      {kind: 'milestone', date: '2026-09-20', title: {zh: 'OmniScholar 发布', en: 'OmniScholar released'} as L, url: URLS.omnischolar},
      {kind: 'milestone', date: '2026-09-15', title: {zh: 'AI4S News 发布', en: 'AI4S News released'} as L, url: URLS.ai4snews},
      {kind: 'milestone', date: '2026-09-01', title: {zh: 'πAI Lab 成立', en: 'πAI Lab founded'} as L},
    ] as {kind: 'paper' | 'milestone'; date?: string; venue?: string; title: L; url?: string}[],
  },
  people: {
    heading: {zh: '团队', en: 'Team'} as L,
    collaborators: {zh: '合作者', en: 'Collaborators'} as L,
  },
  contact: {
    heading: {zh: '共同推动科学发现的\n规模化跃迁', en: 'Join us in driving a leap in the scale of scientific discovery'} as L,
    about: {
      zh: 'πAI Lab 成立于 2026 年 9 月，隶属广东智慧医学国际研究院，由中国科学院院士**贺福初**领衔，以人体蛋白质组导航国际大科学计划（π-HuB）为学术依托',
      en: 'Founded in September 2026, πAI Lab is part of the International Academy of Phronesis Medicine (Guangdong). It is led by **Fuchu He**, Academician of the Chinese Academy of Sciences, and takes the π-HuB international big-science programme, the Proteomic Navigator of the Human Body, as its academic foundation.',
    } as L,
  },
};
