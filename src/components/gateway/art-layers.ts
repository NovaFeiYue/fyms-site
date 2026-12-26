/**
 * 「海上放映室」分层舞台精确坐标（源自 art/gateway/layers.json）
 * 横屏舞台 2560×1440（16:9），手机竖屏舞台 810×1440（9:16），均按舞台整体 cover 叠放
 */

import crystalImg from '../../assets/art/gateway/crystal.webp'
import dawnBeamImg from '../../assets/art/gateway/dawn-beam.webp'
import dawnBgImg from '../../assets/art/gateway/dawn-bg.webp'
import dawnMBeamImg from '../../assets/art/gateway/dawn-m-beam.webp'
import dawnPortraitImg from '../../assets/art/gateway/dawn-portrait.webp'
import firstBeamImg from '../../assets/art/gateway/first-beam.webp'
import firstBgImg from '../../assets/art/gateway/first-bg.webp'
import firstMBeamImg from '../../assets/art/gateway/first-m-beam.webp'
import pineImg from '../../assets/art/gateway/pine.webp'
import relayAfterBeamImg from '../../assets/art/gateway/relay-after-beam.webp'
import relayAfterMBeamImg from '../../assets/art/gateway/relay-after-m-beam.webp'
import relayBeforeBeamImg from '../../assets/art/gateway/relay-before-beam.webp'
import relayBeforeMBeamImg from '../../assets/art/gateway/relay-before-m-beam.webp'
import relayBgImg from '../../assets/art/gateway/relay-bg.webp'
import splitBeamImg from '../../assets/art/gateway/split-beam.webp'
import splitBgImg from '../../assets/art/gateway/split-bg.webp'
import splitMBeamImg from '../../assets/art/gateway/split-m-beam.webp'
import splitPortraitImg from '../../assets/art/gateway/split-portrait.webp'
import sprayImg from '../../assets/art/gateway/spray.webp'
import towerImg from '../../assets/art/gateway/tower.webp'

export interface ArtLayerSpec {
  role: 'bg' | 'subject' | 'prism' | 'standby' | 'beam' | 'beam-after' | 'fg'
  src: string
  width: number
  height: number
  /** [left, top, width, height] 相对舞台归一化坐标 */
  rect: [number, number, number, number]
}

export interface ArtRaySpec {
  from: [number, number]
  to: [number, number]
  kind: 'fade' | 'main' | 'branch' | 'broken'
  destination?: string
  group?: 'before' | 'after'
}

export interface ArtCanvasSpec {
  size: [number, number]
  layers: ArtLayerSpec[]
  rays: ArtRaySpec[]
}

export interface ArtSceneSpec {
  desktop: ArtCanvasSpec
  mobile: ArtCanvasSpec
}

export const ART_SCENES: Record<'first' | 'split' | 'relay' | 'dawn', ArtSceneSpec> = {
  first: {
    desktop: {
      size: [2560, 1440],
      layers: [
        { role: 'bg', src: firstBgImg.src, width: firstBgImg.width, height: firstBgImg.height, rect: [-0.0625, -0.0625, 1.125, 1.125] },
        { role: 'subject', src: towerImg.src, width: towerImg.width, height: towerImg.height, rect: [0.56640625, 0.06944444, 0.309375, 1.00972222] },
        { role: 'beam', src: firstBeamImg.src, width: firstBeamImg.width, height: firstBeamImg.height, rect: [-0.0625, 0.15277778, 0.80820313, 0.35] },
        { role: 'fg', src: pineImg.src, width: pineImg.width, height: pineImg.height, rect: [0.65625, 0.68888889, 0.4140625, 0.41388889] },
      ],
      rays: [{ from: [1719, 528], to: [-260, 348], kind: 'fade' }],
    },
    mobile: {
      size: [810, 1440],
      layers: [
        { role: 'bg', src: firstBgImg.src, width: firstBgImg.width, height: firstBgImg.height, rect: [-1.85185185, -0.0625, 3.55555556, 1.125] },
        { role: 'subject', src: towerImg.src, width: towerImg.width, height: towerImg.height, rect: [0.25555556, 0.24652778, 0.7037037, 0.72638889] },
        { role: 'beam', src: firstMBeamImg.src, width: firstMBeamImg.width, height: firstMBeamImg.height, rect: [-0.06296296, 0.36666667, 0.70740741, 0.18819444] },
        { role: 'fg', src: pineImg.src, width: pineImg.width, height: pineImg.height, rect: [0.31851852, 0.80208333, 0.81481481, 0.25763889] },
      ],
      rays: [{ from: [401, 663], to: [-115, 651], kind: 'fade' }],
    },
  },

  split: {
    desktop: {
      size: [2560, 1440],
      layers: [
        { role: 'bg', src: splitBgImg.src, width: splitBgImg.width, height: splitBgImg.height, rect: [-0.0625, -0.0625, 1.125, 1.125] },
        { role: 'subject', src: towerImg.src, width: towerImg.width, height: towerImg.height, rect: [0.7078125, 0.05694444, 0.35234375, 1.15] },
        { role: 'prism', src: crystalImg.src, width: crystalImg.width, height: crystalImg.height, rect: [0.61171875, 0.35555556, 0.05351562, 0.14305556] },
        { role: 'beam', src: splitBeamImg.src, width: splitBeamImg.width, height: splitBeamImg.height, rect: [0.13203125, 0.04652778, 0.76640625, 0.79861111] },
        { role: 'fg', src: pineImg.src, width: pineImg.width, height: pineImg.height, rect: [0.6171875, 0.79097222, 0.453125, 0.45277778] },
      ],
      rays: [
        { from: [2119, 569], to: [1634, 610], kind: 'main' },
        { from: [1634, 610], to: [1068, 182], kind: 'branch', destination: 'observatory' },
        { from: [1634, 610], to: [453, 507], kind: 'branch', destination: 'greenhouse' },
        { from: [1634, 610], to: [751, 771], kind: 'branch', destination: 'belltower' },
        { from: [1634, 610], to: [1206, 1101], kind: 'branch', destination: 'boathouse' },
      ],
    },
    mobile: {
      size: [810, 1440],
      layers: [
        { role: 'bg', src: splitPortraitImg.src, width: splitPortraitImg.width, height: splitPortraitImg.height, rect: [-0.06296296, -0.0625, 1.12592593, 1.125] },
        { role: 'subject', src: towerImg.src, width: towerImg.width, height: towerImg.height, rect: [0.67407407, 0.27083333, 0.49012346, 0.50625] },
        { role: 'prism', src: crystalImg.src, width: crystalImg.width, height: crystalImg.height, rect: [0.52839506, 0.39236111, 0.11358025, 0.09583333] },
        { role: 'beam', src: splitMBeamImg.src, width: splitMBeamImg.width, height: splitMBeamImg.height, rect: [0.0654321, 0.1875, 0.92592593, 0.50069444] },
        { role: 'fg', src: pineImg.src, width: pineImg.width, height: pineImg.height, rect: [0.39012346, 0.83472222, 0.72962963, 0.23055556] },
      ],
      rays: [
        { from: [681, 604], to: [474, 631], kind: 'main' },
        { from: [474, 631], to: [261, 347], kind: 'branch', destination: 'observatory' },
        { from: [474, 631], to: [130, 569], kind: 'branch', destination: 'greenhouse' },
        { from: [474, 631], to: [258, 716], kind: 'branch', destination: 'belltower' },
        { from: [474, 631], to: [288, 913], kind: 'branch', destination: 'boathouse' },
      ],
    },
  },

  relay: {
    desktop: {
      size: [2560, 1440],
      layers: [
        { role: 'bg', src: relayBgImg.src, width: relayBgImg.width, height: relayBgImg.height, rect: [-0.0625, -0.0625, 1.125, 1.125] },
        { role: 'subject', src: crystalImg.src, width: crystalImg.width, height: crystalImg.height, rect: [0.65546875, 0.22013889, 0.12695312, 0.33888889] },
        { role: 'standby', src: crystalImg.src, width: crystalImg.width, height: crystalImg.height, rect: [0.4953125, 0.60138889, 0.0484375, 0.12916667] },
        { role: 'beam', src: relayBeforeBeamImg.src, width: relayBeforeBeamImg.width, height: relayBeforeBeamImg.height, rect: [0.23554687, 0.21180556, 0.82695312, 0.30763889] },
        { role: 'beam-after', src: relayAfterBeamImg.src, width: relayAfterBeamImg.width, height: relayAfterBeamImg.height, rect: [0.23554687, 0.21180556, 0.82695312, 0.58888889] },
        { role: 'fg', src: sprayImg.src, width: sprayImg.width, height: sprayImg.height, rect: [-0.07382812, 0.74652778, 0.62695312, 0.37152778] },
      ],
      rays: [
        { from: [2820, 525], to: [1840, 550], kind: 'main' },
        { from: [1840, 550], to: [770, 549], kind: 'branch', group: 'before' },
        { from: [1840, 550], to: [1330, 955], kind: 'branch', group: 'after' },
        { from: [1330, 955], to: [770, 549], kind: 'branch', group: 'after' },
      ],
    },
    mobile: {
      size: [810, 1440],
      layers: [
        { role: 'bg', src: relayBgImg.src, width: relayBgImg.width, height: relayBgImg.height, rect: [-0.88888889, -0.0625, 3.55555556, 1.125] },
        { role: 'subject', src: crystalImg.src, width: crystalImg.width, height: crystalImg.height, rect: [0.70617284, 0.30069444, 0.19382716, 0.16319444] },
        { role: 'standby', src: crystalImg.src, width: crystalImg.width, height: crystalImg.height, rect: [0.53209877, 0.57083333, 0.08518519, 0.07152778] },
        { role: 'beam', src: relayBeforeMBeamImg.src, width: relayBeforeMBeamImg.width, height: relayBeforeMBeamImg.height, rect: [0.1382716, 0.28888889, 0.92469136, 0.17986111] },
        { role: 'beam-after', src: relayAfterMBeamImg.src, width: relayAfterMBeamImg.width, height: relayAfterMBeamImg.height, rect: [0.1382716, 0.28888889, 0.92469136, 0.39652778] },
        { role: 'fg', src: sprayImg.src, width: sprayImg.width, height: sprayImg.height, rect: [-0.17037037, 0.775, 1.62222222, 0.30416667] },
      ],
      rays: [
        { from: [920, 545], to: [650, 545], kind: 'main' },
        { from: [650, 545], to: [210, 549], kind: 'branch', group: 'before' },
        { from: [650, 545], to: [465, 871], kind: 'branch', group: 'after' },
        { from: [465, 871], to: [210, 549], kind: 'branch', group: 'after' },
      ],
    },
  },

  dawn: {
    desktop: {
      size: [2560, 1440],
      layers: [
        { role: 'bg', src: dawnBgImg.src, width: dawnBgImg.width, height: dawnBgImg.height, rect: [-0.0625, -0.0625, 1.125, 1.125] },
        { role: 'subject', src: towerImg.src, width: towerImg.width, height: towerImg.height, rect: [0.70117188, 0.23819444, 0.1625, 0.53055556] },
        { role: 'prism', src: crystalImg.src, width: crystalImg.width, height: crystalImg.height, rect: [0.6171875, 0.34652778, 0.02695313, 0.07152778] },
        { role: 'beam', src: dawnBeamImg.src, width: dawnBeamImg.width, height: dawnBeamImg.height, rect: [0.19609375, 0.21875, 0.60976562, 0.38611111] },
        { role: 'fg', src: pineImg.src, width: pineImg.width, height: pineImg.height, rect: [0.7125, 0.85, 0.38242188, 0.38263889] },
      ],
      rays: [
        { from: [1936, 568], to: [1614, 548], kind: 'main' },
        { from: [1614, 548], to: [582, 395], kind: 'branch', destination: 'observatory' },
        { from: [1614, 548], to: [798, 556], kind: 'branch', destination: 'greenhouse' },
        { from: [1614, 548], to: [1120, 661], kind: 'branch', destination: 'belltower' },
        { from: [1614, 548], to: [1375, 790], kind: 'branch', destination: 'boathouse' },
      ],
    },
    mobile: {
      size: [810, 1440],
      layers: [
        { role: 'bg', src: dawnPortraitImg.src, width: dawnPortraitImg.width, height: dawnPortraitImg.height, rect: [-0.06296296, -0.0625, 1.12592593, 1.125] },
        { role: 'subject', src: towerImg.src, width: towerImg.width, height: towerImg.height, rect: [0.68641975, 0.35069444, 0.30246914, 0.3125] },
        { role: 'prism', src: crystalImg.src, width: crystalImg.width, height: crystalImg.height, rect: [0.56296296, 0.41597222, 0.06296296, 0.05277778] },
        { role: 'beam', src: dawnMBeamImg.src, width: dawnMBeamImg.width, height: dawnMBeamImg.height, rect: [0.09012346, 0.21944444, 0.81481481, 0.42847222] },
        { role: 'fg', src: pineImg.src, width: pineImg.width, height: pineImg.height, rect: [0.41975309, 0.89027778, 0.73580247, 0.23263889] },
      ],
      rays: [
        { from: [639, 637], to: [481, 635], kind: 'main' },
        { from: [481, 635], to: [260, 376], kind: 'branch', destination: 'observatory' },
        { from: [481, 635], to: [133, 560], kind: 'branch', destination: 'greenhouse' },
        { from: [481, 635], to: [230, 705], kind: 'branch', destination: 'belltower' },
        { from: [481, 635], to: [299, 872], kind: 'branch', destination: 'boathouse' },
      ],
    },
  },
}

/** 独立背景与前景图引用（给同世界局部衍生镜头使用） */
export const ART_RAW = {
  firstBg: firstBgImg,
  splitBg: splitBgImg,
  splitPortrait: splitPortraitImg,
  crystal: crystalImg,
  pine: pineImg,
  spray: sprayImg,
  tower: towerImg,
}
