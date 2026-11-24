import type { Metadata } from 'next'

import { getLanguageAlternates } from '@/lib/localizedUrls'
import { getRequestLanguage } from '@/lib/serverLanguage'

import sources from '../../../tools/universe-player/observation-sources.json'
import plates from '../../../tools/universe-player/plates.json'

const moonNames = {
  phobos: '火卫一', deimos: '火卫二', io: '木卫一 · 艾奥', europa: '木卫二 · 欧罗巴',
  ganymede: '木卫三 · 盖尼米德', callisto: '木卫四 · 卡利斯托', mimas: '土卫一 · 米玛斯',
  enceladus: '土卫二 · 恩克拉多斯', dione: '土卫四 · 狄俄涅', rhea: '土卫五 · 瑞亚',
  titan: '土卫六 · 泰坦', triton: '海卫一 · 特里同',
} as const

const noticesPath = '/third-party-notices'
const textureSource = 'https://www.solarsystemscope.com/textures/'
const textureLicense = 'https://creativecommons.org/licenses/by/4.0/'
const starSource = 'https://github.com/astronexus/HYG-Database'
const starLicense = 'https://creativecommons.org/licenses/by-sa/4.0/'
const threeLicense = 'https://threejs.org/license/'
const texts = {
  en: {
    title: 'Third-party notices',
    scope: 'Sources and licenses for the interactive Universe.',
    textures: 'Solar System Scope / INOVE – Solar Textures',
    textureAdaptation: 'Includes source maps for planets, the Sun, the Moon, clouds, and Saturn’s rings. Maps were resized, converted to WebP, and used in shader rendering. Earth and Mars close-ups use 4096 × 2048 derivatives of Solar System Scope’s 8K maps.',
    stars: 'David Nash / Astronexus – HYG Database v4.0',
    starAdaptation: 'The derived catalog selects 21,440 stars with estimated distances and rounds right ascension, declination, distance in parsecs, absolute magnitude, and color. The adapted dataset is available under the same CC BY-SA 4.0 license.',
    download: 'Download the adapted star catalog (JSON)',
    observations: 'ESA/Hubble observations and NASA/JPL maps',
    observationsTerms: 'The Sun shows accelerated, modeled plasma motion. Titan combines David Seal’s simulated Voyager colors with modeled haze and clouds inspired by Cassini. Missing coverage on Io and Triton and low-detail areas of the Mimas, Enceladus, Dione and Rhea mosaics use illustrative terrain. The fallback albedos are downsized from the credited maps. Fine relief during fallback, cloud contrast on Uranus and Neptune, and exoplanet surfaces are illustrative. Exoplanet models use catalog radius, mass and equilibrium temperature where available. Nebula plates were resized, converted to WebP and reprojected into modeled depth.',
    milkyWay: 'Milky Way visualization: NASA’s Goddard Space Flight Center Scientific Visualization Studio; Ernie Wright; Gaia DR2 data: ESA/Gaia/DPAC.',
    threeCopy: 'Local copy of the distributed MIT notice',
    threeDescription: 'The player embeds the Three.js copyright and MIT license notice.',
    returnLink: 'Return to Universe',
  },
  zh: {
    title: '第三方许可说明',
    scope: '此处列出 Universe 交互场景使用的素材来源及许可。',
    textures: 'Solar System Scope / INOVE：太阳系纹理',
    textureAdaptation: '包含行星、太阳、月球、云层和土星环的原始纹理。素材经缩放、转成 WebP，并用于着色器渲染。地球与火星的 4096 × 2048 近景图取自 Solar System Scope 的 8K 原图。',
    stars: 'David Nash / Astronexus：HYG 星表 v4.0',
    starAdaptation: '改编星表选出 21,440 颗有估算距离的恒星，并对赤经、赤纬、以秒差距计的距离、绝对星等和颜色数据取近似值。改编数据继续按 CC BY-SA 4.0 许可提供。',
    download: '下载改编星表（JSON）',
    observations: 'ESA/Hubble 观测图像与 NASA/JPL 地图',
    observationsTerms: '太阳的等离子体运动为加速示意。泰坦以 David Seal 模拟旅行者号色彩的大气图为底图，参照卡西尼号观测绘制雾霾和云层。木卫一和海卫一底图的缺测区，以及土卫一、土卫二、土卫四、土卫五拼图中缺少细节的区域，使用示意地貌。回退底图由相同来源缩小制作；回退时的细小地貌、天王星和海王星增强的云带均为示意。系外行星外观参照目录中可用的半径、质量和平衡温度绘制。星云观测图经缩放、WebP 转码及模拟深度重投影。',
    milkyWay: '银河系可视化：NASA 戈达德太空飞行中心科学可视化工作室；Ernie Wright；Gaia DR2 数据：ESA/Gaia/DPAC。',
    threeCopy: '查看随网站分发的 MIT 许可声明',
    threeDescription: '播放器内嵌 Three.js 的版权与 MIT 许可声明。',
    returnLink: '返回 Universe',
  },
}

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage()
  return {
    title: texts[language].title,
    description: texts[language].scope,
    alternates: getLanguageAlternates(noticesPath, language),
  }
}

export default async function ThirdPartyNotices() {
  const language = await getRequestLanguage()
  const text = texts[language]
  const linkClass = 'underline underline-offset-4'

  return (
    <article className="mx-auto max-w-3xl px-6 pb-16 pt-28 leading-relaxed">
      <h1 className="mb-4 text-3xl font-semibold">{text.title}</h1>
      <p>{text.scope}</p>
      <section className="mt-8 space-y-2" aria-labelledby="textures-license">
        <h2 id="textures-license" className="text-xl font-semibold">
          <a className={linkClass} href={textureSource}>{text.textures}</a>
        </h2>
        <p><a className={linkClass} href={textureLicense}>CC BY 4.0</a></p>
        <p>{text.textureAdaptation}</p>
      </section>
      <section className="mt-8 space-y-2" aria-labelledby="stars-license">
        <h2 id="stars-license" className="text-xl font-semibold">
          <a className={linkClass} href={starSource}>{text.stars}</a>
        </h2>
        <p><a className={linkClass} href={starLicense}>CC BY-SA 4.0</a></p>
        <p>{text.starAdaptation}</p>
        <p><a className={linkClass} href="/universe-player/atlas-star-catalog.json" download>{text.download}</a></p>
      </section>
      <section className="mt-8 space-y-2" aria-labelledby="observation-sources">
        <h2 id="observation-sources" className="text-xl font-semibold">{text.observations}</h2>
        <p>{text.observationsTerms}</p>
        <ul className="list-disc pl-5">
          <li><a className={linkClass} href="https://esahubble.org/copyright/">ESA/Hubble Image and Video Usage</a></li>
          <li><a className={linkClass} href="https://space.jpl.nasa.gov/tmaps/">NASA/JPL Planetary Texture Maps</a></li>
          <li><a className={linkClass} href="https://www.jpl.nasa.gov/jpl-image-use-policy/">NASA/JPL Image Use Policy</a></li>
          <li><a className={linkClass} href="https://science.nasa.gov/resource/haze-layers-on-titan/">Cassini · Haze Layers on Titan</a></li>
          <li><a className={linkClass} href="https://svs.gsfc.nasa.gov/4851/#credits">{text.milkyWay}</a></li>
        </ul>
        <ul className="list-disc space-y-2 pl-5">
          {(Object.keys(moonNames) as Array<keyof typeof moonNames>).map(key => (
            <li key={key} id={key} className="scroll-mt-24">
              <a className={linkClass} href={sources[key][1]}>
                {language === 'zh' ? moonNames[key] : key[0].toUpperCase() + key.slice(1)}
              </a>{' — '}{sources[key][0]}
            </li>
          ))}
          {plates.map(([id, title, url, credit]) => (
            <li key={id} id={id} className="scroll-mt-24"><a className={linkClass} href={url}>{title}</a>{' — '}{credit}</li>
          ))}
        </ul>
      </section>
      <section className="mt-8 space-y-2" aria-labelledby="three-license">
        <h2 id="three-license" className="text-xl font-semibold">Three.js</h2>
        <p><a className={linkClass} href={threeLicense}>MIT License</a></p>
        <p>{text.threeDescription} <a className={linkClass} href="https://github.com/101arrowz/fflate/blob/v0.8.3/LICENSE">fflate · MIT</a></p>
        <p><a className={linkClass} href="/universe-player/THREE-LICENSE.txt">{text.threeCopy}</a></p>
      </section>
      <p className="mt-10"><a className={linkClass} href={`/Universe?lang=${language}`}>{text.returnLink}</a></p>
    </article>
  )
}
