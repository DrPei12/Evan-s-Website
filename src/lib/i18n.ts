import type { Language } from '@/lib/languagePreference'

export { LANGUAGE_STORAGE_KEY, type Language } from '@/lib/languagePreference'

export const messages = {
  en: {
    navbar: {
      home: 'Home',
      about: 'About',
      projects: 'Projects',
      blog: 'Blog',
      universe: 'Universe',
      contact: 'Contact',
      theme: 'Toggle theme',
      language: 'Switch to Chinese',
    },
    hero: {
      greeting: "Hello, I'm",
      tagline:
        'Turning messy workflows into reliable AI tools and software.',
      subtitle:
        'I build AI agents, developer tools, and RAG systems—focused less on demos and more on software that holds up in daily use.',
      focusAreas: ['Agent workflows', 'RAG products', 'Developer tools'],
      viewProjects: 'View Projects',
      contactMe: 'Contact Me',
      photoAlt: "Evan's photo",
    },
    home: {
      featuredEyebrow: 'Selected work',
      featuredTitle: 'Selected projects',
      featuredDescription:
        'A few shipped projects from real workflows—straightforward interfaces, practical AI where it actually helps, built for daily use.',
      featuredCta: 'See all projects',
      caseStudyCta: 'Read the case study',
      techTitle: 'What I build with',
      techDescription:
        'The stack follows the problem, mostly centered on TypeScript web apps, Python backends, local-first desktop software, and LLM workflow engineering.',
      ctaTitle: 'Start a conversation',
      ctaDescription:
        'Have a project worth building or want to talk shop about AI agents and developer tools? Feel free to reach out.',
      ctaButton: 'Get In Touch',
    },
    about: {
      title: 'About Me',
      intro:
        "I'm Evan Payne, an AI Engineer and Developer with a passion for building intelligent systems and beautiful digital experiences. With expertise in both AI/ML and modern web technologies, I bridge the gap between cutting-edge AI research and practical applications.",
      skillsTitle: 'Technical Skills',
      skills: {
        'AI & Machine Learning': [
          'Harness Engineering',
          'LangChain',
          'Vector Databases',
          'RAG Systems',
          'Agent Frameworks',
        ],
        'Full-stack': [
          'Frontend: React + Next.js + TypeScript, Tailwind CSS, Framer Motion',
          'Backend API: Python + FastAPI, PostgreSQL',
          'Runtime & Deployment: Node.js, Python, Docker',
        ],
        'Tools & Platforms': [
          'Git',
          'codex',
          'AWS',
          'Linux',
          'REST APIs',
        ],
      },
      valuesTitle: 'What I Value',
      values: [
        {
          title: 'Continuous Learning',
          description:
            'Technology evolves rapidly. I stay current with the latest advancements in AI and web development.',
        },
        {
          title: 'Clean Code',
          description:
            'Writing maintainable, well-structured code is essential for long-term project success.',
        },
        {
          title: 'User-Centric',
          description:
            'Great products solve real problems. I focus on delivering value to end users.',
        },
        {
          title: 'Performance',
          description:
            'Fast, efficient applications provide better user experiences and use fewer resources.',
        },
      ],
      journeyTitle: 'My Journey',
      journey: [
        {
          year: 'Present',
          title: 'AI Engineer & Developer',
          description:
            'Building intelligent applications, automation systems, and exploring the frontiers of AI agents.',
        },
        {
          year: '2023',
          title: 'Full Stack Developer',
          description:
            'Expanded into AI/ML development while continuing web development work for various clients.',
        },
        {
          year: '2021',
          title: 'Web Development',
          description:
            'Started building web applications with modern frameworks and cloud platforms.',
        },
        {
          year: '2019',
          title: 'First Lines of Code',
          description:
            'Began programming journey, discovering the power of software to create and solve problems.',
        },
      ],
      connectTitle: "Let's Connect",
      connectDescription:
        "I'm always interested in hearing about new projects, opportunities, or just connecting with fellow developers.",
    },
    projects: {
      title: 'Projects',
      description:
        "A collection of projects I've worked on, showcasing my skills in AI development, web applications, and automation systems.",
      filters: ['All', 'AI/ML', 'Web', 'Automation'],
      loading: 'Loading projects...',
      empty: 'No projects yet.',
      emptyCta: 'Go to Admin to add your first project',
      fallbackDescription: 'Click to read more about this project...',
      githubTitle: 'More on GitHub',
      githubDescription:
        'Check out my GitHub profile for more projects, contributions, and open source work.',
      githubButton: 'View GitHub Profile',
    },
    blog: {
      title: 'Blog',
      description:
        'Thoughts, tutorials, and insights on AI development, web technologies, and the future of software.',
      loading: 'Loading posts...',
      empty: 'No posts yet.',
      emptyCta: 'Go to Admin to create your first post',
      readMore: 'Read More',
      stayUpdated: 'Stay Updated',
      subscribeDescription:
        'Subscribe to get notified when I publish new articles and share insights.',
      emailPlaceholder: 'Enter your email',
      subscribe: 'Subscribe',
    },
    contact: {
      title: 'Contact',
      description:
        "Have a project in mind or just want to say hello? I'd love to hear from you.",
      sendMessageTitle: 'Send a Message',
      getInTouchTitle: 'Get In Touch',
      followMe: 'Follow Me',
      availabilityTitle: 'Availability',
      availabilityDescription:
        "I'm currently open to new projects and collaborations. Feel free to reach out if you have an interesting idea or need help with an AI/ML project.",
      name: 'Name',
      email: 'Email',
      subject: 'Subject',
      message: 'Message',
      namePlaceholder: 'Your name',
      emailPlaceholder: 'your@email.com',
      subjectPlaceholder: "What's this about?",
      messagePlaceholder: 'Your message...',
      send: 'Send Message',
      sending: 'Sending...',
      success: "Message sent successfully! I'll get back to you soon.",
      location: 'Location',
      locationValue: 'Shanghai, China',
    },
    footer: {
      role: 'AI Engineer & Developer',
      rights: 'All rights reserved.',
    },
  },
  zh: {
    navbar: {
      home: '首页',
      about: '关于',
      projects: '项目',
      blog: '博客',
      universe: 'Universe',
      contact: '联系',
      theme: '切换主题',
      language: '切换到英文',
    },
    hero: {
      greeting: '你好，我是',
      tagline: '把繁琐的流程做成顺手的 AI 工具和软件。',
      subtitle:
        '平时主要做 AI Agent、开发者工具和 RAG 相关产品。相比堆概念，我更在意东西能不能在真实场景里稳定跑起来。',
      focusAreas: ['Agent 工作流', 'RAG 产品', '开发者工具'],
      viewProjects: '查看项目',
      contactMe: '联系我',
      photoAlt: 'Evan 的照片',
    },
    home: {
      featuredEyebrow: '项目',
      featuredTitle: '做过的几个东西',
      featuredDescription:
        '挑了几个已经跑在真实场景里的项目：先理顺流程，再把 AI 放进该放的位置，界面尽量克制，拿起来就能用。',
      featuredCta: '查看全部项目',
      caseStudyCta: '查看案例',
      techTitle: '日常在用的工具',
      techDescription:
        '技术选型跟着问题走，平时写得最多的是 TypeScript 全栈、Python 后端、本地优先桌面端，以及围绕大模型的工作流工程。',
      ctaTitle: '聊聊你的想法',
      ctaDescription:
        '如果有合适的项目想一起做，或者想交流 AI Agent 和工具开发，随时发消息给我。',
      ctaButton: '联系我',
    },
    about: {
      title: '关于我',
      intro:
        '我是裴云丞，一名 AI 工程师和开发者，热衷于构建智能系统与优雅的数字体验。凭借 AI/ML 与现代 Web 技术的结合，我致力于把前沿研究转化为可落地的产品。',
      skillsTitle: '技术能力',
      skills: {
        'AI 与机器学习': [
          'Harness Engineering',
          'LangChain',
          '向量数据库',
          'RAG 系统',
          'Agent 框架',
        ],
        全栈技术栈: [
          '前端：React + Next.js + TypeScript、Tailwind CSS、Framer Motion',
          '后端 API：Python + FastAPI、PostgreSQL',
          '全栈运行 & 部署：Node.js、Python、Docker',
        ],
        '工具与平台': ['Git', 'codex', 'AWS', 'Linux', 'REST APIs'],
      },
      valuesTitle: '我重视的事情',
      values: [
        {
          title: '持续学习',
          description: '技术更新很快，我会持续跟进 AI 与 Web 开发的最新进展。',
        },
        {
          title: '代码整洁',
          description: '可维护、结构清晰的代码，是项目长期成功的基础。',
        },
        {
          title: '以用户为中心',
          description: '好产品解决真实问题，我关注最终用户真正获得的价值。',
        },
        {
          title: '性能体验',
          description: '更快、更高效的应用，能带来更好的体验，也更节省资源。',
        },
      ],
      journeyTitle: '我的经历',
      journey: [
        {
          year: '现在',
          title: 'AI 工程师与开发者',
          description: '持续构建智能应用、自动化系统，并探索 AI Agent 的前沿能力。',
        },
        {
          year: '2023',
          title: '全栈开发者',
          description: '在继续进行 Web 开发的同时，逐步扩展到 AI/ML 方向。',
        },
        {
          year: '2021',
          title: 'Web 开发',
          description: '开始使用现代框架与云平台构建 Web 应用。',
        },
        {
          year: '2019',
          title: '写下第一行代码',
          description: '从此开始编程旅程，发现软件在创造与解决问题上的力量。',
        },
      ],
      connectTitle: '欢迎联系',
      connectDescription:
        '我一直乐于了解新的项目、机会，或只是和同行开发者交流。',
    },
    projects: {
      title: '项目',
      description:
        '这里收集了我参与过的一些项目，展示我在 AI 开发、Web 应用与自动化系统方面的能力。',
      filters: ['全部', 'AI/ML', '网页', '自动化'],
      loading: '正在加载项目...',
      empty: '还没有项目内容。',
      emptyCta: '前往后台添加第一个项目',
      fallbackDescription: '点击查看这个项目的更多内容...',
      githubTitle: '更多项目见 GitHub',
      githubDescription: '你也可以前往我的 GitHub 查看更多项目、贡献和开源作品。',
      githubButton: '查看 GitHub 主页',
    },
    blog: {
      title: '博客',
      description: '分享我对 AI 开发、Web 技术与软件未来的一些思考、教程和洞见。',
      loading: '正在加载文章...',
      empty: '还没有博客内容。',
      emptyCta: '前往后台创建第一篇文章',
      readMore: '阅读全文',
      stayUpdated: '保持更新',
      subscribeDescription: '订阅后可以在我发布新文章和洞见时第一时间收到提醒。',
      emailPlaceholder: '输入你的邮箱',
      subscribe: '订阅',
    },
    contact: {
      title: '联系我',
      description: '如果你有想法中的项目，或者只是想打个招呼，欢迎联系我。',
      sendMessageTitle: '发送消息',
      getInTouchTitle: '联系方式',
      followMe: '关注我',
      availabilityTitle: '合作状态',
      availabilityDescription:
        '我目前愿意接受新的项目与合作。如果你有有趣的想法，或者需要 AI/ML 相关帮助，欢迎联系我。',
      name: '姓名',
      email: '邮箱',
      subject: '主题',
      message: '内容',
      namePlaceholder: '你的名字',
      emailPlaceholder: 'your@email.com',
      subjectPlaceholder: '这次想聊什么？',
      messagePlaceholder: '请输入你的消息...',
      send: '发送消息',
      sending: '发送中...',
      success: '消息发送成功，我会尽快回复你。',
      location: '地点',
      locationValue: '中国上海',
    },
    footer: {
      role: 'AI 工程师 & 独立开发者',
      rights: '保留所有权利。',
    },
  },
}

export function getDateLocale(language: Language) {
  return language === 'zh' ? 'zh-CN' : 'en-US'
}
