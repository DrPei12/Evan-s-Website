import fs from 'node:fs'
import path from 'node:path'

import matter from 'gray-matter'
import sharp from 'sharp'

const rootDir = process.cwd()
const blogDir = path.join(rootDir, 'content', 'blog')
const publicDir = path.join(rootDir, 'public')
const fontStack =
  '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Noto Sans CJK SC", Arial, sans-serif'

const coverOverrides = {
  'ai-alchemy-employee-skills': {
    title: 'AI 炼丹',
    subtitle: '员工经验 → Skill 化 → 岗位替代',
    chips: [],
    placement: 'left-gradient',
  },
  'dario-amodei-dwarkesh-podcast-2026': {
    title: 'AI 的下一次跳跃',
    subtitle: 'Scaling Laws 到数据中心国家',
    chips: ['Anthropic', 'AGI 路线图', '算力'],
  },
  'elon-musk-dwarkesh-podcast-2026': {
    title: '太空数据中心',
    subtitle: '马斯克的 AI 算力新边疆',
    chips: ['SpaceX', '轨道算力', '36个月'],
  },
}

function parseArgs(argv) {
  const options = {
    all: false,
    dryRun: false,
    locale: 'zh',
    slugs: new Set(),
  }

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]

    if (arg === '--all') {
      options.all = true
      continue
    }

    if (arg === '--dry-run') {
      options.dryRun = true
      continue
    }

    if (arg === '--locale') {
      options.locale = argv[index + 1] || 'zh'
      index += 1
      continue
    }

    if (arg.startsWith('--locale=')) {
      options.locale = arg.slice('--locale='.length) || 'zh'
      continue
    }

    if (arg === '--slug') {
      options.slugs.add(argv[index + 1])
      index += 1
      continue
    }

    if (arg.startsWith('--slug=')) {
      options.slugs.add(arg.slice('--slug='.length))
      continue
    }

    throw new Error(`Unknown argument: ${arg}`)
  }

  return options
}

function escapeXml(value) {
  return String(value).replace(/[&<>"]/g, (char) => {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
    }[char]
  })
}

function publicPathToFile(imagePath) {
  if (!imagePath || /^https?:\/\//i.test(imagePath)) {
    return null
  }

  return path.join(publicDir, imagePath.replace(/^\/+/, ''))
}

function localPublicUrl(filePath) {
  return `/${path.relative(publicDir, filePath).replace(/\\/g, '/')}`
}

function isLabeledCover(imagePath) {
  return /(?:^|\/)cover-labeled\.(?:webp|png|jpe?g)$/i.test(imagePath || '')
}

function readPosts() {
  return fs
    .readdirSync(blogDir)
    .filter((fileName) => fileName.endsWith('.md'))
    .sort()
    .map((fileName) => {
      const filePath = path.join(blogDir, fileName)
      const parsed = matter(fs.readFileSync(filePath, 'utf8'))
      const slug = fileName.replace(/\.md$/, '')

      return {
        slug,
        filePath,
        data: parsed.data,
        content: parsed.content,
      }
    })
}

function findUnlabeledSource(post) {
  const coverImage = post.data.cover_image
  const coverFile = publicPathToFile(coverImage)

  if (!coverFile) {
    return null
  }

  if (!isLabeledCover(coverImage) && fs.existsSync(coverFile)) {
    return coverFile
  }

  const coverDir = path.dirname(coverFile)
  const candidateNames = [
    'cover-generated.webp',
    'cover-generated.png',
    'cover-generated.jpg',
    'cover.webp',
    'cover.png',
    'cover.jpg',
    `${post.slug}-cover.webp`,
    `${post.slug}-cover.png`,
    `${post.slug}-cover.jpg`,
  ]

  for (const name of candidateNames) {
    const candidate = path.join(coverDir, name)

    if (fs.existsSync(candidate)) {
      return candidate
    }
  }

  return fs.existsSync(coverFile) ? coverFile : null
}

function firstSentence(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .split(/[。.!?！？]/)[0]
    .trim()
}

function splitTitle(title, locale = 'zh') {
  const normalized = String(title || '').replace(/\s+/g, ' ').trim()
  const [first, second] = normalized.split(/[：:——-]/).map((part) => part.trim())
  const titleLimit = locale === 'en' ? 32 : 16

  if (first && second) {
    return {
      title: first.length <= titleLimit ? first : `${first.slice(0, titleLimit - 1)}…`,
      subtitle: second.length <= (locale === 'en' ? 34 : 22)
        ? second
        : `${second.slice(0, locale === 'en' ? 33 : 21)}…`,
    }
  }

  if (normalized.length <= titleLimit) {
    return {
      title: normalized,
      subtitle: '',
    }
  }

  const cutAt = normalized.slice(0, titleLimit - 1).lastIndexOf(' ')
  const titleEnd = cutAt > 10 ? cutAt : titleLimit - 1
  return {
    title: `${normalized.slice(0, titleEnd)}…`,
    subtitle: normalized.slice(titleEnd + 1, locale === 'en' ? 64 : 37),
  }
}

function labelsFor(post, locale = 'zh') {
  const override = coverOverrides[post.slug]

  if (override && locale === 'zh') {
    return override
  }

  const title = locale === 'en' ? post.data.title_en || post.data.title : post.data.title
  const excerpt = locale === 'en' ? post.data.excerpt_en || post.data.excerpt : post.data.excerpt
  const split = splitTitle(title, locale)
  const tags = Array.isArray(post.data.tags) ? post.data.tags : []
  const chips = tags
    .map((tag) => String(tag).trim())
    .filter(Boolean)
    .filter((tag) => locale !== 'en' || !/[\u3400-\u9fff]/.test(tag))
    .slice(0, 3)

  return {
    title: split.title,
    subtitle: (() => {
      const sentence = firstSentence(excerpt) || split.subtitle
      return locale === 'en' && sentence.length > 64
        ? `${sentence.slice(0, 61).trim()}…`
        : sentence
    })(),
    chips,
  }
}

function coverCleanup({ width, height }) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect x="0" y="650" width="${width}" height="250" fill="#f7ecd7" opacity="0.98"/>
  </svg>`)
}

function coverOverlay({ width, height, title, subtitle, chips, locale = 'zh', placement = 'bottom' }) {
  const base = Math.min(width, height)
  const titleScale = locale === 'en' && title.length > 25 ? 0.075 : locale === 'en' ? 0.095 : 0.105

  if (placement === 'left-gradient') {
    const pad = Math.round(base * 0.078)
    const titleSize = Math.round(base * titleScale)
    const subtitleSize = Math.round(base * 0.043)
    const chipSize = Math.round(base * 0.033)
    const chipHeight = Math.round(base * 0.072)
    const chipGap = Math.round(base * 0.018)
    const panelY = Math.round(height * 0.46)
    const panelHeight = Math.round(base * 0.3)
    const panelWidth = Math.round(width * 0.68)
    const titleY = panelY + Math.round(titleSize * 1.05)
    const subtitleY = titleY + Math.round(subtitleSize * 1.38)
    const chipY = panelY + panelHeight - chipHeight - Math.round(base * 0.04)
    const shadow = 'rgba(0,0,0,0.48)'
    let chipX = pad
    const chipNodes = chips
      .slice(0, 3)
      .map((chip) => {
        const chipWidth = Math.max(
          Math.round(base * 0.15),
          Math.round(chip.length * chipSize * 0.92 + base * 0.08)
        )
        const node = `<g>
          <rect x="${chipX}" y="${chipY}" width="${chipWidth}" height="${chipHeight}" rx="${Math.round(
            chipHeight / 2
          )}" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.72)" stroke-width="2"/>
          <text x="${chipX + chipWidth / 2}" y="${chipY + chipHeight / 2 + chipSize * 0.36}" text-anchor="middle" font-family='${fontStack}' font-size="${chipSize}" font-weight="800" fill="#ffffff">${escapeXml(
            chip
          )}</text>
        </g>`

        chipX += chipWidth + chipGap
        return node
      })
      .join('\n')

    return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="readabilityMask" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="rgba(8,18,32,0.9)"/>
          <stop offset="0.48" stop-color="rgba(8,18,32,0.62)"/>
          <stop offset="1" stop-color="rgba(8,18,32,0)"/>
        </linearGradient>
        <filter id="titleShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="${shadow}"/>
        </filter>
      </defs>
      <rect x="0" y="${panelY}" width="${panelWidth}" height="${panelHeight}" fill="url(#readabilityMask)"/>
      <text x="${pad}" y="${titleY}" font-family='${fontStack}' font-size="${titleSize}" font-weight="900" fill="#ffffff" filter="url(#titleShadow)">${escapeXml(
        title
      )}</text>
      ${
        subtitle
          ? `<text x="${pad}" y="${subtitleY}" font-family='${fontStack}' font-size="${subtitleSize}" font-weight="800" fill="rgba(255,255,255,0.92)" filter="url(#titleShadow)">${escapeXml(
              subtitle
            )}</text>`
          : ''
      }
      ${chipNodes}
    </svg>`)
  }

  if (placement === 'top') {
    const titleSize = Math.round(base * titleScale)
    const subtitleSize = Math.round(base * 0.04)
    const titleY = Math.round(base * 0.16)
    const subtitleY = titleY + Math.round(subtitleSize * 1.35)

    return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="rgba(255,255,255,0.85)"/>
        </filter>
      </defs>
      <text x="${width / 2}" y="${titleY}" text-anchor="middle" font-family='${fontStack}' font-size="${titleSize}" font-weight="900" fill="#15223a" filter="url(#softShadow)">${escapeXml(
        title
      )}</text>
      ${
        subtitle
          ? `<text x="${width / 2}" y="${subtitleY}" text-anchor="middle" font-family='${fontStack}' font-size="${subtitleSize}" font-weight="800" fill="#2c4a63" filter="url(#softShadow)">${escapeXml(
              subtitle
            )}</text>`
          : ''
      }
    </svg>`)
  }

  const pad = Math.round(base * 0.08)
  const titleSize = Math.round(base * titleScale)
  const subtitleSize = Math.round(base * 0.045)
  const chipSize = Math.round(base * 0.034)
  const chipHeight = Math.round(base * 0.074)
  const chipGap = Math.round(base * 0.018)
  const panelHeight = Math.round(base * 0.46)
  const panelY = height - panelHeight
  const titleY = panelY + titleSize * 1.2
  const subtitleY = titleY + subtitleSize * 1.45
  const shadow = 'rgba(0,0,0,0.46)'
  let chipX = pad
  const chipY = height - pad - chipHeight
  const chipNodes = chips
    .slice(0, 3)
    .map((chip) => {
      const chipWidth = Math.max(
        Math.round(base * 0.15),
        Math.round(chip.length * chipSize * 0.92 + base * 0.08)
      )
      const node = `<g>
        <rect x="${chipX}" y="${chipY}" width="${chipWidth}" height="${chipHeight}" rx="${Math.round(
          chipHeight / 2
        )}" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.72)" stroke-width="2"/>
        <text x="${chipX + chipWidth / 2}" y="${chipY + chipHeight / 2 + chipSize * 0.36}" text-anchor="middle" font-family='${fontStack}' font-size="${chipSize}" font-weight="800" fill="#ffffff">${escapeXml(
          chip
        )}</text>
      </g>`

      chipX += chipWidth + chipGap
      return node
    })
    .join('\n')

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="rgba(8,18,32,0)"/>
        <stop offset="0.32" stop-color="rgba(8,18,32,0.62)"/>
        <stop offset="1" stop-color="rgba(8,18,32,0.94)"/>
      </linearGradient>
      <filter id="titleShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="${shadow}"/>
      </filter>
    </defs>
    <rect x="0" y="${panelY}" width="${width}" height="${panelHeight}" fill="url(#scrim)"/>
    <text x="${pad}" y="${titleY}" font-family='${fontStack}' font-size="${titleSize}" font-weight="900" fill="#ffffff" filter="url(#titleShadow)">${escapeXml(
      title
    )}</text>
    ${
      subtitle
        ? `<text x="${pad}" y="${subtitleY}" font-family='${fontStack}' font-size="${subtitleSize}" font-weight="800" fill="rgba(255,255,255,0.92)" filter="url(#titleShadow)">${escapeXml(
            subtitle
          )}</text>`
        : ''
    }
    ${chipNodes}
  </svg>`)
}

async function generateCover(post, sourceFile, outputFile, locale) {
  const labels = labelsFor(post, locale)

  const composites = []

  if (locale === 'en' && post.slug === 'ai-alchemy-employee-skills') {
    composites.push({
      input: coverCleanup({ width: 1600, height: 900 }),
      left: 0,
      top: 0,
    })
  }

  composites.push({
    input: coverOverlay({
      width: 1600,
      height: 900,
      locale,
      ...labels,
    }),
    left: 0,
    top: 0,
  })

  await sharp(sourceFile)
    .rotate()
    .resize({
      width: 1600,
      height: 900,
      fit: 'cover',
      position: 'center',
      withoutEnlargement: false,
    })
    .composite(composites)
    .webp({ quality: 88 })
    .toFile(outputFile)

  return {
    ...labels,
    output: localPublicUrl(outputFile),
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  const posts = readPosts()
  const results = []

  for (const post of posts) {
    if (options.slugs.size > 0 && !options.slugs.has(post.slug)) {
      continue
    }

    if (options.locale === 'zh' && !options.all && options.slugs.size === 0 && isLabeledCover(post.data.cover_image)) {
      continue
    }

    const sourceFile = findUnlabeledSource(post)

    if (!sourceFile) {
      results.push({
        slug: post.slug,
        skipped: true,
        reason: 'No local cover image found',
      })
      continue
    }

    const outputFile = path.join(
      publicDir,
      'images',
      'blog',
      post.slug,
      options.locale === 'en' ? 'cover-labeled-en.webp' : 'cover-labeled.webp'
    )

    if (!options.dryRun) {
      fs.mkdirSync(path.dirname(outputFile), { recursive: true })
      const generated = await generateCover(post, sourceFile, outputFile, options.locale)
      results.push({
        slug: post.slug,
        source: localPublicUrl(sourceFile),
        ...generated,
      })
    } else {
      results.push({
        slug: post.slug,
        source: localPublicUrl(sourceFile),
        output: localPublicUrl(outputFile),
      })
    }
  }

  console.log(JSON.stringify(results, null, 2))
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
