import type { Metadata } from 'next'

import { getLanguageAlternates } from '@/lib/localizedUrls'
import { getRequestLanguage } from '@/lib/serverLanguage'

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
    textureAdaptation: 'Includes source maps for planets, the Sun, the Moon, clouds, and Saturn’s rings. Maps were resized, converted to WebP, and used in shader rendering.',
    stars: 'David Nash / Astronexus – HYG Database v4.0',
    starAdaptation: 'The derived catalog selects 21,440 stars with estimated distances and rounds right ascension, declination, distance in parsecs, absolute magnitude, and color. The adapted dataset is available under the same CC BY-SA 4.0 license.',
    download: 'Download the adapted star catalog (JSON)',
    observations: 'ESA/Hubble observations and NASA/JPL maps',
    observationsTerms: 'Individual observing teams and image credits appear with the relevant object in the player. Observatory images and planetary maps retain their own source and usage conditions.',
    milkyWay: 'Milky Way visualization: NASA’s Goddard Space Flight Center Scientific Visualization Studio; Ernie Wright; Gaia DR2 data: ESA/Gaia/DPAC.',
    threeCopy: 'Local copy of the distributed MIT notice',
    threeDescription: 'The player embeds the Three.js copyright and MIT license notice.',
    returnLink: 'Return to Universe',
  },
  zh: {
    title: '第三方许可说明',
    scope: '此处列出 Universe 交互场景使用的素材来源及许可。',
    textures: 'Solar System Scope / INOVE：太阳系纹理',
    textureAdaptation: '包含行星、太阳、月球、云层和土星环的原始纹理。素材经缩放、转成 WebP，并用于着色器渲染。',
    stars: 'David Nash / Astronexus：HYG 星表 v4.0',
    starAdaptation: '改编星表选出 21,440 颗有估算距离的恒星，并对赤经、赤纬、以秒差距计的距离、绝对星等和颜色数据取近似值。改编数据继续按 CC BY-SA 4.0 许可提供。',
    download: '下载改编星表（JSON）',
    observations: 'ESA/Hubble 观测图像与 NASA/JPL 地图',
    observationsTerms: '各观测团队和图像的详细署名随播放器中的对应天体显示。观测图像和行星地图保留各自来源及使用条件。',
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
          <li><a className={linkClass} href="https://svs.gsfc.nasa.gov/4851/#credits">{text.milkyWay}</a></li>
        </ul>
      </section>
      <section className="mt-8 space-y-2" aria-labelledby="three-license">
        <h2 id="three-license" className="text-xl font-semibold">Three.js</h2>
        <p><a className={linkClass} href={threeLicense}>MIT License</a></p>
        <p>{text.threeDescription}</p>
        <p><a className={linkClass} href="/universe-player/THREE-LICENSE.txt">{text.threeCopy}</a></p>
      </section>
      <p className="mt-10"><a className={linkClass} href={`/Universe?lang=${language}`}>{text.returnLink}</a></p>
    </article>
  )
}
