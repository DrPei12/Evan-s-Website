import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const W = 1600;
const H = 900;
const font = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Noto Sans CJK SC", Arial, sans-serif';

function esc(value) {
  return String(value).replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char]);
}

function textLines(lines, x, y, opts = {}) {
  const size = opts.size || 34;
  const weight = opts.weight || 500;
  const color = opts.color || '#132033';
  const lineGap = opts.lineGap || Math.round(size * 1.22);
  const anchor = opts.anchor || 'middle';
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family='${font}' font-size="${size}" font-weight="${weight}" fill="${color}">${lines
    .map((line, index) => `<tspan x="${x}" dy="${index === 0 ? 0 : lineGap}">${esc(line)}</tspan>`)
    .join('')}</text>`;
}

function node(item) {
  const fill = item.fill || '#ffffff';
  const stroke = item.stroke || '#244056';
  const accent = item.accent || '#1f7a8c';
  const radius = item.r || 26;
  const titleY = item.y + (item.desc ? 42 : item.h / 2 + 12);
  const descY = titleY + 44;
  const descLines = Array.isArray(item.desc) ? item.desc : item.desc ? [item.desc] : [];
  return `<g filter="url(#shadow)">
    <rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>
    <rect x="${item.x}" y="${item.y}" width="${item.w}" height="12" rx="${radius}" fill="${accent}" opacity="0.95"/>
    ${textLines([item.title], item.x + item.w / 2, titleY, { size: item.titleSize || 34, weight: 800, color: '#0f172a' })}
    ${descLines.length ? textLines(descLines, item.x + item.w / 2, descY, { size: item.descSize || 23, weight: 500, color: '#46586f', lineGap: Math.round((item.descSize || 23) * 1.28) }) : ''}
  </g>`;
}

function arrow(item) {
  const color = item.color || '#31566b';
  const dash = item.dash ? ` stroke-dasharray="${item.dash}"` : '';
  const pathData = item.c
    ? `M ${item.x1} ${item.y1} C ${item.c[0]} ${item.c[1]}, ${item.c[2]} ${item.c[3]}, ${item.x2} ${item.y2}`
    : `M ${item.x1} ${item.y1} L ${item.x2} ${item.y2}`;
  const labelX = item.lx || (item.x1 + item.x2) / 2;
  const labelY = item.ly || (item.y1 + item.y2) / 2;
  const label = item.label
    ? `<rect x="${labelX - 92}" y="${labelY - 26}" width="184" height="42" rx="21" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
    ${textLines([item.label], labelX, labelY + 10, { size: item.labelSize || 21, weight: 700, color: '#334155' })}`
    : '';
  return `<g>
    <path d="${pathData}" fill="none" stroke="${color}" stroke-width="${item.width || 4}" stroke-linecap="round" marker-end="url(#arrow)"${dash}/>
    ${label}
  </g>`;
}

function groupBox(item) {
  return `<g>
    <rect x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}" rx="28" fill="${item.fill || '#ffffff'}" opacity="${item.opacity || 0.45}" stroke="${item.stroke || '#94a3b8'}" stroke-width="3" stroke-dasharray="12 10"/>
    ${textLines([item.title], item.x + 26, item.y + 42, { size: 28, weight: 800, color: item.color || '#334155', anchor: 'start' })}
  </g>`;
}

function render(diagram) {
  const content = [
    ...(diagram.groups || []).map(groupBox),
    ...(diagram.arrows || []).map(arrow),
    ...(diagram.nodes || []).map(node),
    ...(diagram.notes || []).map((note) => textLines(note.lines, note.x, note.y, note.opts || {})),
  ].join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title desc">
  <title id="title">${esc(diagram.title)}</title>
  <desc id="desc">${esc(diagram.desc || diagram.title)}</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f8fafc"/>
      <stop offset="0.55" stop-color="#eef7f8"/>
      <stop offset="1" stop-color="#f7f3e8"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#0f172a" flood-opacity="0.13"/>
    </filter>
    <marker id="arrow" markerWidth="16" markerHeight="16" refX="13" refY="8" orient="auto" markerUnits="strokeWidth">
      <path d="M 2 2 L 14 8 L 2 14 z" fill="#31566b"/>
    </marker>
  </defs>
  <rect width="1600" height="900" fill="url(#bg)"/>
  <circle cx="1410" cy="120" r="190" fill="#dceef0" opacity="0.52"/>
  <circle cx="140" cy="790" r="230" fill="#f0dfbd" opacity="0.34"/>
  ${textLines([diagram.title], 800, 78, { size: 42, weight: 900, color: '#0f172a' })}
  ${diagram.subtitle ? textLines([diagram.subtitle], 800, 125, { size: 24, weight: 600, color: '#557086' }) : ''}
  ${content}
</svg>`;
}

const diagrams = [
  {
    slug: '5d-thinking-ai-engineer',
    file: 'architecture-labeled.svg',
    title: '5D 思维：从单点技术到认知系统',
    subtitle: '层级升级 + 跨域迁移 + 反馈校正',
    groups: [
      { x: 70, y: 160, w: 520, h: 650, title: '纵向层级' },
      { x: 640, y: 160, w: 890, h: 650, title: '横向维度与反馈' },
    ],
    nodes: [
      { x: 150, y: 660, w: 360, h: 86, title: 'L0 本能', desc: '生存反应' },
      { x: 150, y: 548, w: 360, h: 86, title: 'L1 遵从', desc: '默认规则' },
      { x: 150, y: 436, w: 360, h: 86, title: 'L2 批判', desc: '建立模型' },
      { x: 150, y: 324, w: 360, h: 86, title: 'L3 综合', desc: '容纳矛盾' },
      { x: 150, y: 212, w: 360, h: 86, title: 'L4 创造', desc: '生成框架' },
      { x: 720, y: 245, w: 250, h: 110, title: '技术线', desc: '模型 / 代码' },
      { x: 1030, y: 245, w: 250, h: 110, title: '商业线', desc: '价值 / 市场' },
      { x: 720, y: 420, w: 250, h: 110, title: '沟通线', desc: '协作 / 表达' },
      { x: 1030, y: 420, w: 250, h: 110, title: '人生线', desc: '目标 / 选择' },
      { x: 875, y: 610, w: 250, h: 120, title: '认知系统', desc: ['跨层判断', '跨域迁移'], fill: '#fff8e6', accent: '#c8842f' },
    ],
    arrows: [
      { x1: 330, y1: 660, x2: 330, y2: 302, label: '层级升级', lx: 435, ly: 482 },
      { x1: 510, y1: 255, x2: 720, y2: 300, label: '迁移' },
      { x1: 1125, y1: 530, x2: 1025, y2: 610, label: '反馈' },
      { x1: 845, y1: 530, x2: 940, y2: 610, label: '校正' },
      { x1: 970, y1: 665, x2: 1030, y2: 355, dash: '10 10', label: '重构' },
    ],
  },
  {
    slug: 'anthropic-compute-ai-future',
    file: 'compute-flywheel-architecture-labeled.svg',
    title: '前沿 AI 算力飞轮',
    subtitle: '资本、能源、数据中心、芯片、云平台与产品互相放大',
    nodes: [
      { x: 135, y: 230, w: 250, h: 110, title: '资本投入', desc: '融资 / 长约' },
      { x: 465, y: 185, w: 250, h: 110, title: '电力土地', desc: 'GW 级资源' },
      { x: 795, y: 230, w: 250, h: 110, title: '数据中心', desc: '供电 / 冷却' },
      { x: 1115, y: 330, w: 250, h: 110, title: '多芯片', desc: 'GPU / TPU / Trainium' },
      { x: 995, y: 585, w: 250, h: 110, title: '云平台', desc: 'AWS / Google / Azure' },
      { x: 645, y: 635, w: 250, h: 110, title: '训练推理', desc: '规模化调度' },
      { x: 315, y: 585, w: 250, h: 110, title: 'Claude 产品', desc: '企业分发' },
      { x: 155, y: 410, w: 250, h: 110, title: '收入议价', desc: '需求反哺' },
      { x: 650, y: 395, w: 300, h: 130, title: '算力编排层', desc: ['合同 / 合规', '调度 / 监控'], fill: '#fff8e6', accent: '#c8842f' },
    ],
    arrows: [
      { x1: 385, y1: 285, x2: 465, y2: 240 },
      { x1: 715, y1: 240, x2: 795, y2: 285 },
      { x1: 1045, y1: 300, x2: 1115, y2: 365 },
      { x1: 1190, y1: 440, x2: 1105, y2: 585 },
      { x1: 995, y1: 640, x2: 895, y2: 675 },
      { x1: 645, y1: 690, x2: 565, y2: 640 },
      { x1: 315, y1: 640, x2: 280, y2: 520 },
      { x1: 280, y1: 410, x2: 260, y2: 340 },
      { x1: 865, y1: 340, x2: 820, y2: 395, label: '复杂度' },
      { x1: 945, y1: 460, x2: 1115, y2: 385, label: '资源选择' },
      { x1: 650, y1: 460, x2: 405, y2: 640, label: '产品化' },
    ],
  },
  {
    slug: 'cisco-ai-summit-2026',
    file: 'architecture-labeled.svg',
    title: '企业 AI 工厂：从意图到数字劳动力',
    subtitle: '自然语言意图进入推理、工具、系统、网络与评估闭环',
    groups: [{ x: 95, y: 185, w: 1380, h: 575, title: '企业运行闭环' }],
    nodes: [
      { x: 145, y: 370, w: 220, h: 120, title: '用户意图', desc: '自然语言' },
      { x: 440, y: 285, w: 240, h: 120, title: '推理模型', desc: '计划 / 判断' },
      { x: 740, y: 285, w: 240, h: 120, title: '工具调用', desc: 'API / workflow' },
      { x: 1040, y: 285, w: 260, h: 120, title: '企业系统', desc: 'CRM / ERP / 数据' },
      { x: 1040, y: 520, w: 260, h: 120, title: '网络边缘', desc: 'Cisco 基础设施' },
      { x: 740, y: 520, w: 240, h: 120, title: '评估反馈', desc: 'ROI / 质量' },
      { x: 440, y: 520, w: 240, h: 120, title: '数字劳动力', desc: '持续执行' },
    ],
    arrows: [
      { x1: 365, y1: 430, x2: 440, y2: 345, label: '表达' },
      { x1: 680, y1: 345, x2: 740, y2: 345, label: '分解' },
      { x1: 980, y1: 345, x2: 1040, y2: 345, label: '行动' },
      { x1: 1170, y1: 405, x2: 1170, y2: 520, label: '落地' },
      { x1: 1040, y1: 580, x2: 980, y2: 580, label: '结果' },
      { x1: 740, y1: 580, x2: 680, y2: 580, label: '校验' },
      { x1: 560, y1: 520, x2: 560, y2: 405, label: '迭代' },
    ],
  },
  {
    slug: 'claude-agent-teams',
    file: 'architecture-labeled.svg',
    title: 'Agent Teams：共享任务板上的并行协作',
    subtitle: '区别于一次性派发的 subagent，团队成员能互相沟通并汇总验收',
    nodes: [
      { x: 110, y: 365, w: 230, h: 125, title: '用户', desc: '目标 / 约束' },
      { x: 430, y: 360, w: 260, h: 135, title: 'Team Lead', desc: '拆分 / 协调', fill: '#fff8e6', accent: '#c8842f' },
      { x: 735, y: 120, w: 310, h: 115, title: '共享任务板', desc: '状态 / 依赖' },
      { x: 795, y: 295, w: 240, h: 115, title: '前端 Agent', desc: '界面实现' },
      { x: 1090, y: 295, w: 240, h: 115, title: '后端 Agent', desc: '接口数据' },
      { x: 795, y: 505, w: 240, h: 115, title: '测试 Agent', desc: '验证缺陷' },
      { x: 1090, y: 505, w: 240, h: 115, title: '研究 Agent', desc: '资料方案' },
      { x: 625, y: 690, w: 335, h: 120, title: '汇总验收', desc: '报告 / PR / 交付' },
    ],
    arrows: [
      { x1: 340, y1: 430, x2: 430, y2: 430, label: '提出任务' },
      { x1: 690, y1: 390, x2: 830, y2: 235, label: '登记' },
      { x1: 895, y1: 235, x2: 895, y2: 295 },
      { x1: 1010, y1: 235, x2: 1180, y2: 295 },
      { x1: 895, y1: 235, x2: 895, y2: 505 },
      { x1: 1010, y1: 235, x2: 1180, y2: 505 },
      { x1: 1035, y1: 352, x2: 1090, y2: 352, label: '互相沟通' },
      { x1: 1035, y1: 560, x2: 1090, y2: 560, label: '互相质疑' },
      { x1: 895, y1: 620, x2: 795, y2: 690, label: '合流' },
      { x1: 1210, y1: 620, x2: 960, y2: 735, label: '交付' },
    ],
  },
  {
    slug: 'fruit-fly-brain-upload-singularity-dawn',
    file: 'architecture-labeled.svg',
    title: '果蝇全脑仿真：从连接组到具身行为',
    subtitle: '不是复制意识，而是把神经模型接进身体与环境闭环',
    groups: [
      { x: 75, y: 178, w: 650, h: 590, title: '大脑重建' },
      { x: 780, y: 178, w: 740, h: 590, title: '具身闭环' },
    ],
    nodes: [
      { x: 135, y: 270, w: 240, h: 105, title: 'EM 扫描', desc: '切片图像' },
      { x: 435, y: 270, w: 240, h: 105, title: '连接组', desc: '神经线路' },
      { x: 285, y: 480, w: 260, h: 110, title: 'LIF 模型', desc: '脉冲动力学' },
      { x: 285, y: 625, w: 260, h: 110, title: '递质推断', desc: '兴奋 / 抑制' },
      { x: 845, y: 260, w: 240, h: 110, title: '感觉输入', desc: '味觉 / 触觉' },
      { x: 1145, y: 260, w: 250, h: 110, title: '虚拟身体', desc: '关节 / 网格' },
      { x: 1145, y: 485, w: 250, h: 110, title: 'MuJoCo 物理', desc: '环境交互' },
      { x: 845, y: 485, w: 240, h: 110, title: '行为输出', desc: '行走 / 梳理' },
      { x: 1000, y: 640, w: 260, h: 105, title: '15ms 同步', desc: '脑-身状态' },
    ],
    arrows: [
      { x1: 375, y1: 322, x2: 435, y2: 322 },
      { x1: 555, y1: 375, x2: 420, y2: 480, label: '建模' },
      { x1: 415, y1: 590, x2: 415, y2: 625 },
      { x1: 545, y1: 535, x2: 845, y2: 315, label: '接入' },
      { x1: 1085, y1: 315, x2: 1145, y2: 315 },
      { x1: 1270, y1: 370, x2: 1270, y2: 485 },
      { x1: 1145, y1: 540, x2: 1085, y2: 540 },
      { x1: 965, y1: 595, x2: 1050, y2: 640, label: '反馈' },
      { x1: 1130, y1: 640, x2: 905, y2: 595, label: '闭环' },
    ],
  },
  {
    slug: 'harness-engineering-agent-era',
    file: 'architecture-labeled.svg',
    title: 'Harness Engineering：把模型变成可运营 Agent',
    subtitle: 'Prompt 和 Context 之外，还需要运行时、状态、工具、护栏、评估与反馈',
    groups: [
      { x: 90, y: 175, w: 980, h: 590, title: 'Agent Harness' },
      { x: 1120, y: 175, w: 360, h: 590, title: 'Evaluation Harness' },
    ],
    nodes: [
      { x: 465, y: 380, w: 240, h: 130, title: '模型核心', desc: 'LLM 推理', fill: '#fff8e6', accent: '#c8842f' },
      { x: 155, y: 250, w: 240, h: 110, title: 'Prompt', desc: '任务表达' },
      { x: 455, y: 220, w: 270, h: 110, title: 'Context', desc: '记忆 / 文档' },
      { x: 765, y: 250, w: 240, h: 110, title: '工具权限', desc: 'API / 文件' },
      { x: 155, y: 555, w: 240, h: 110, title: '状态存储', desc: '进度 / 会话' },
      { x: 455, y: 610, w: 270, h: 110, title: 'Trace 日志', desc: '可观测性' },
      { x: 765, y: 555, w: 240, h: 110, title: '护栏恢复', desc: '限制 / 重试' },
      { x: 1185, y: 300, w: 235, h: 115, title: 'Grader', desc: '自动评分' },
      { x: 1185, y: 500, w: 235, h: 115, title: '反馈改进', desc: '用例 / 回归' },
    ],
    arrows: [
      { x1: 395, y1: 305, x2: 465, y2: 425 },
      { x1: 590, y1: 330, x2: 590, y2: 380 },
      { x1: 765, y1: 305, x2: 705, y2: 425 },
      { x1: 395, y1: 610, x2: 465, y2: 485 },
      { x1: 590, y1: 610, x2: 590, y2: 510 },
      { x1: 765, y1: 610, x2: 705, y2: 485 },
      { x1: 705, y1: 445, x2: 1185, y2: 355, label: '执行样本' },
      { x1: 1305, y1: 415, x2: 1305, y2: 500 },
      { x1: 1185, y1: 560, x2: 1005, y2: 610, label: '回流' },
    ],
  },
  {
    slug: 'jeff-dean-50-agents-future-developers',
    file: 'architecture-labeled.svg',
    title: '未来开发者：管理一组智能体而不只是写代码',
    subtitle: '需求越清楚，Agent 分工、实现、测试和审查越可靠',
    nodes: [
      { x: 105, y: 365, w: 230, h: 120, title: '开发者', desc: '定义问题' },
      { x: 405, y: 210, w: 260, h: 110, title: '需求约束', desc: 'spec / 边界' },
      { x: 405, y: 520, w: 260, h: 110, title: '验收标准', desc: '测试 / 指标' },
      { x: 730, y: 365, w: 250, h: 125, title: '任务编排', desc: '拆分 / 分派', fill: '#fff8e6', accent: '#c8842f' },
      { x: 1060, y: 165, w: 220, h: 105, title: '搜索 Agent', desc: '资料定位' },
      { x: 1300, y: 285, w: 220, h: 105, title: '实现 Agent', desc: '代码变更' },
      { x: 1300, y: 510, w: 220, h: 105, title: '测试 Agent', desc: '验证行为' },
      { x: 1060, y: 630, w: 220, h: 105, title: '审查 Agent', desc: '风险把关' },
      { x: 755, y: 690, w: 250, h: 110, title: '汇总 PR', desc: '人类验收' },
    ],
    arrows: [
      { x1: 335, y1: 425, x2: 405, y2: 265 },
      { x1: 335, y1: 425, x2: 405, y2: 575 },
      { x1: 665, y1: 265, x2: 730, y2: 405 },
      { x1: 665, y1: 575, x2: 730, y2: 450 },
      { x1: 980, y1: 405, x2: 1060, y2: 215 },
      { x1: 980, y1: 420, x2: 1300, y2: 335 },
      { x1: 980, y1: 455, x2: 1300, y2: 560 },
      { x1: 980, y1: 470, x2: 1060, y2: 680 },
      { x1: 1170, y1: 630, x2: 950, y2: 690, label: '合并' },
      { x1: 880, y1: 690, x2: 515, y2: 630, label: '验收' },
    ],
  },
  {
    slug: 'lidar-causal-world-model',
    file: 'causal-lidar-world-model-architecture-labeled.svg',
    title: 'LiDAR 因果时序世界模型',
    subtitle: '同时建模世界如何变化，以及传感器为什么看到这些点',
    groups: [
      { x: 95, y: 170, w: 600, h: 600, title: '观测与动作' },
      { x: 755, y: 170, w: 750, h: 600, title: '生成机制与验证' },
    ],
    nodes: [
      { x: 155, y: 260, w: 235, h: 110, title: 'LiDAR 时序', desc: '多帧点云' },
      { x: 435, y: 260, w: 235, h: 110, title: '自车动作', desc: '速度 / 轨迹' },
      { x: 295, y: 500, w: 235, h: 110, title: '场景 Agent', desc: '车辆 / 行人' },
      { x: 805, y: 245, w: 255, h: 115, title: '世界动力学', desc: '运动因果' },
      { x: 1110, y: 245, w: 255, h: 115, title: '遮挡机制', desc: '可见性变化' },
      { x: 1110, y: 485, w: 255, h: 115, title: '传感器观测', desc: '线数 / 天气' },
      { x: 805, y: 485, w: 255, h: 115, title: '未来状态', desc: '占据 / scene flow' },
      { x: 640, y: 665, w: 245, h: 105, title: '干预变量', desc: '如果换动作' },
      { x: 1045, y: 665, w: 275, h: 105, title: '反事实评测', desc: '安全验证' },
    ],
    arrows: [
      { x1: 390, y1: 315, x2: 805, y2: 300, label: '输入' },
      { x1: 670, y1: 315, x2: 805, y2: 310 },
      { x1: 530, y1: 555, x2: 805, y2: 520, label: '交互' },
      { x1: 1060, y1: 305, x2: 1110, y2: 305 },
      { x1: 1238, y1: 360, x2: 1238, y2: 485 },
      { x1: 1110, y1: 540, x2: 1060, y2: 540 },
      { x1: 930, y1: 485, x2: 930, y2: 360, label: '预测' },
      { x1: 760, y1: 665, x2: 875, y2: 600, label: '干预' },
      { x1: 1000, y1: 600, x2: 1120, y2: 665, label: '验证' },
    ],
  },
  {
    slug: 'openclow-webui-troubleshooting',
    file: 'architecture-labeled.svg',
    title: 'OpenClaw WebUI 无回复排查链路',
    subtitle: '后端成功不等于前端可见，必须沿消息路径逐层定位',
    nodes: [
      { x: 120, y: 360, w: 230, h: 115, title: 'WebUI', desc: '输入 / 展示' },
      { x: 430, y: 360, w: 230, h: 115, title: 'Gateway', desc: '请求转发' },
      { x: 735, y: 210, w: 250, h: 115, title: 'Session 状态', desc: '会话 / 队列' },
      { x: 735, y: 510, w: 250, h: 115, title: 'Agent Loop', desc: 'run / step' },
      { x: 1060, y: 210, w: 240, h: 115, title: 'LLM API', desc: '模型返回' },
      { x: 1060, y: 510, w: 240, h: 115, title: '工具调用', desc: '外部动作' },
      { x: 720, y: 690, w: 275, h: 110, title: '流式返回', desc: 'chunk / event' },
      { x: 1150, y: 690, w: 250, h: 110, title: 'Trace 日志', desc: '定位断点' },
    ],
    arrows: [
      { x1: 350, y1: 417, x2: 430, y2: 417, label: '请求' },
      { x1: 660, y1: 390, x2: 735, y2: 265, label: '建会话' },
      { x1: 860, y1: 325, x2: 860, y2: 510, label: '驱动' },
      { x1: 985, y1: 568, x2: 1060, y2: 568, label: '调用' },
      { x1: 985, y1: 260, x2: 1060, y2: 260, label: '生成' },
      { x1: 860, y1: 625, x2: 860, y2: 690, label: '输出' },
      { x1: 720, y1: 745, x2: 235, y2: 475, label: '返回' },
      { x1: 985, y1: 745, x2: 1150, y2: 745, label: '观测' },
    ],
  },
  {
    slug: 'ouroboros-self-evolving-agent',
    file: 'architecture-labeled.svg',
    title: 'Ouroboros：自我进化不是改参数，而是工程闭环',
    subtitle: '长期运行、外部记忆、可修改代码、审查门禁与重启加载组成连续性',
    groups: [
      { x: 85, y: 180, w: 1000, h: 590, title: '长期 Agent 运行时' },
      { x: 1130, y: 180, w: 350, h: 590, title: '自修改闭环' },
    ],
    nodes: [
      { x: 145, y: 295, w: 230, h: 115, title: 'Telegram', desc: '消息入口' },
      { x: 455, y: 295, w: 250, h: 115, title: 'Colab 运行时', desc: '常驻 worker' },
      { x: 755, y: 295, w: 250, h: 115, title: 'LLM 工具循环', desc: '思考 / 调用' },
      { x: 455, y: 535, w: 250, h: 115, title: '外部记忆', desc: 'Drive / 日志' },
      { x: 755, y: 535, w: 250, h: 115, title: '后台循环', desc: '空闲唤醒' },
      { x: 1175, y: 270, w: 245, h: 115, title: 'GitHub 代码', desc: '身体本体' },
      { x: 1175, y: 455, w: 245, h: 115, title: '自修改', desc: '提交变更' },
      { x: 1175, y: 640, w: 245, h: 115, title: '重启加载', desc: '新版本生效' },
    ],
    arrows: [
      { x1: 375, y1: 352, x2: 455, y2: 352, label: '输入' },
      { x1: 705, y1: 352, x2: 755, y2: 352, label: '上下文' },
      { x1: 880, y1: 410, x2: 880, y2: 535, label: '记录' },
      { x1: 705, y1: 590, x2: 755, y2: 590, label: '唤醒' },
      { x1: 1005, y1: 352, x2: 1175, y2: 327, label: '读写' },
      { x1: 1298, y1: 385, x2: 1298, y2: 455, label: '修改' },
      { x1: 1298, y1: 570, x2: 1298, y2: 640, label: '重启' },
      { x1: 1175, y1: 700, x2: 1005, y2: 590, label: '回到运行时' },
    ],
  },
];

for (const diagram of diagrams) {
  const dir = path.join(root, 'public', 'images', 'blog', diagram.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, diagram.file), render(diagram), 'utf8');
}

console.log(`generated ${diagrams.length} labeled diagrams`);
