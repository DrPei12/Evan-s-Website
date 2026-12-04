'use client'

import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import * as THREE from 'three'

import styles from './EvanPayneStarfield.module.css'

type Language = 'en' | 'zh'

const DESKTOP_SWARM = 3600
const TABLET_SWARM = 2400
const MOBILE_SWARM = 1500
const PACKET_COUNT = 24
const PACKET_SEGS = 7
const MAX_RIPPLES = 20
const DODECA_RADIUS = 2.65
const FORMATION_LOCK_TIME = 5.35

const PHI = (1 + Math.sqrt(5)) / 2
const INV_PHI = 1 / PHI

type DodecaFace = {
  center: THREE.Vector3
  normal: THREE.Vector3
  verts: THREE.Vector3[]
}

type DodecaGeometryData = {
  adj: number[][]
  edges: Array<[number, number]>
  faces: DodecaFace[]
  vertices: THREE.Vector3[]
}

function buildDodecahedron(radius: number): DodecaGeometryData {
  const raw: Array<[number, number, number]> = []
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) {
        raw.push([x, y, z])
      }
    }
  }
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      raw.push([0, a * INV_PHI, b * PHI])
      raw.push([a * INV_PHI, b * PHI, 0])
      raw.push([a * PHI, 0, b * INV_PHI])
    }
  }

  const vertices = raw.map(([x, y, z]) => new THREE.Vector3(x, y, z).normalize().multiplyScalar(radius))
  const expectedEdgeLen = (2 / (PHI * Math.sqrt(3))) * radius
  const edges: Array<[number, number]> = []
  const adj: number[][] = Array.from({ length: vertices.length }, () => [])

  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      if (Math.abs(vertices[i].distanceTo(vertices[j]) - expectedEdgeLen) < radius * 0.06) {
        edges.push([i, j])
        adj[i].push(j)
        adj[j].push(i)
      }
    }
  }

  const rawNormals: Array<[number, number, number]> = []
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      rawNormals.push([0, a, b * PHI])
      rawNormals.push([a, b * PHI, 0])
      rawNormals.push([b * PHI, 0, a])
    }
  }

  const faces: DodecaFace[] = rawNormals.map(([nx, ny, nz]) => {
    const normal = new THREE.Vector3(nx, ny, nz).normalize()
    const ranked = vertices
      .map((v) => ({ dot: v.dot(normal), v }))
      .sort((a, b) => b.dot - a.dot)
      .slice(0, 5)
    const center = new THREE.Vector3()
    ranked.forEach((r) => center.add(r.v))
    center.multiplyScalar(0.2)
    const ref = Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
    const u = new THREE.Vector3().crossVectors(ref, normal).normalize()
    const w = new THREE.Vector3().crossVectors(normal, u)
    ranked.sort((a, b) => {
      const da = a.v.clone().sub(center)
      const db = b.v.clone().sub(center)
      return Math.atan2(da.dot(w), da.dot(u)) - Math.atan2(db.dot(w), db.dot(u))
    })
    return { center, normal, verts: ranked.map((r) => r.v) }
  })

  return { adj, edges, faces, vertices }
}

function createSeededRandom(seed: number) {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let result = value
    result = Math.imul(result ^ (result >>> 15), result | 1)
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61)
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296
  }
}

function createGaussian(random: () => number) {
  return () => {
    const u1 = Math.max(1e-6, random())
    const u2 = random()
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2)
  }
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function smootherstep(t: number) {
  const x = Math.max(0, Math.min(1, t))
  return x * x * x * (x * (x * 6 - 15) + 10)
}

const quadVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const backdropFragmentShader = /* glsl */ `
  precision highp float;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uPulse;
  uniform float uForm;
  uniform float uScroll;
  varying vec2 vUv;
  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (vUv - 0.5) * aspect;
    float r = length(p);
    float coreHalo = exp(-r * r * 5.8) * (0.018 + uForm * 0.022 + uPulse * 0.032);
    float rimSweep = exp(-pow(r - 0.28, 2.0) * 32.0) * 0.012 * uForm * (0.7 + 0.3 * sin(atan(p.y, p.x) * 2.0 - uTime * 0.35));
    vec3 col = vec3(0.42, 0.58, 0.84) * coreHalo + vec3(0.75, 0.86, 1.0) * rimSweep;
    col *= 1.0 - smoothstep(0.55, 1.0, uScroll) * 0.85;
    gl_FragColor = vec4(col, 1.0);
  }
`

const glassVertexShader = /* glsl */ `
  uniform float uScroll;
  varying vec3 vViewPos;
  varying vec3 vViewNormal;
  varying vec3 vLocalPos;
  void main() {
    vec3 pos = position * mix(1.0, 1.35, uScroll * uScroll);
    vec4 vp = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = vp.xyz;
    vViewNormal = normalize(normalMatrix * normal);
    vLocalPos = position;
    gl_Position = projectionMatrix * vp;
  }
`

const glassFragmentShader = /* glsl */ `
  uniform float uOpacity;
  uniform float uTime;
  uniform float uRevealY;
  varying vec3 vViewPos;
  varying vec3 vViewNormal;
  varying vec3 vLocalPos;
  void main() {
    vec3 V = normalize(-vViewPos);
    vec3 N = normalize(vViewNormal);
    float ndv = abs(dot(N, V));

    float fresR = pow(1.0 - ndv, 3.6);
    float fresG = pow(1.0 - ndv, 3.1);
    float fresB = pow(1.0 - ndv, 2.55);

    vec3 keyDir = normalize(vec3(-0.55, 0.72, 0.58));
    vec3 rimDir = normalize(vec3(0.68, -0.45, 0.42));
    float specKey = pow(max(0.0, dot(reflect(-keyDir, N), V)), 42.0) * 0.36;
    float specRim = pow(max(0.0, dot(reflect(-rimDir, N), V)), 22.0) * 0.14;

    float sheen = 0.5 + 0.5 * sin(dot(vLocalPos, vec3(1.1, 1.4, 0.9)) - uTime * 0.75);
    float caustic = pow(sheen, 5.0) * (0.045 + fresG * 0.08);

    vec3 dispCol = vec3(
      fresR * 0.96 + specRim * 1.15,
      fresG * 0.92 + caustic * 0.9,
      fresB * 1.08 + caustic * 1.1
    );
    float frostNoise = sin(vLocalPos.x * 4.6 + vLocalPos.z * 4.1) * 0.30 + cos(vLocalPos.y * 5.4 - vLocalPos.x * 2.9) * 0.18;
    float revealMask = smoothstep(uRevealY - 0.58, uRevealY + 0.42, vViewPos.y + frostNoise);
    float frostFront = exp(-pow((vViewPos.y + frostNoise - uRevealY) * 2.6, 2.0)) * smoothstep(-3.4, -2.2, uRevealY) * 0.24;
    vec3 finalCol = dispCol * 0.78 + vec3(0.95, 0.98, 1.0) * (specKey + frostFront) + vec3(0.86, 0.93, 1.0) * specRim;
    float alpha = clamp(0.014 + fresG * 0.14 + specKey * 0.85 + specRim * 0.45 + caustic + frostFront * 0.65, 0.0, 0.52) * uOpacity * revealMask;
    if (alpha < 0.002) discard;
    gl_FragColor = vec4(finalCol, alpha);
  }
`

const ribbonVertexShader = /* glsl */ `
  uniform vec2 uResolution;
  uniform float uScroll;
  attribute vec3 aNext;
  attribute float aSide;
  attribute float aAlong;
  attribute float aWidth;
  attribute vec3 aCol;
  attribute float aAlpha;
  varying vec2 vUv;
  varying vec3 vCol;
  varying float vAlpha;
  varying float vDepth;
  varying float vWorldY;
  varying vec3 vLocalP;
  void main() {
    float es = uScroll * uScroll * (3.0 - 2.0 * uScroll);
    vec3 p0 = position * mix(1.0, 1.45, es);
    vec3 p1 = aNext * mix(1.0, 1.45, es);
    vec4 vp0 = modelViewMatrix * vec4(p0, 1.0);
    vec4 vp1 = modelViewMatrix * vec4(p1, 1.0);
    vec4 cp0 = projectionMatrix * vp0;
    vec4 cp1 = projectionMatrix * vp1;

    vec2 ndc0 = cp0.xy / max(cp0.w, 0.001);
    vec2 ndc1 = cp1.xy / max(cp1.w, 0.001);
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 dir = (ndc1 - ndc0) * aspect;
    float len = length(dir);
    dir = len > 0.0001 ? dir / len : vec2(1.0, 0.0);
    vec2 perp = vec2(-dir.y, dir.x) / aspect;

    float persp = 11.4 / max(4.0, -vp0.z);
    float pxWidth = aWidth * persp;
    vec2 offset = perp * (aSide * pxWidth * 2.0 / max(uResolution.y, 1.0));

    gl_Position = cp0 + vec4(offset * cp0.w, 0.0, 0.0);
    vUv = vec2(aAlong, aSide * 0.5 + 0.5);
    vCol = aCol;
    vAlpha = aAlpha * (1.0 - smoothstep(0.45, 0.95, es));
    vDepth = clamp((-vp0.z - 8.4) / 5.8, 0.0, 1.0);
    vWorldY = vp0.y;
    vLocalP = p0;
  }
`

const ribbonFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uGlobalOpacity;
  uniform float uMode;
  uniform float uRevealY;
  varying vec2 vUv;
  varying vec3 vCol;
  varying float vAlpha;
  varying float vDepth;
  varying float vWorldY;
  varying vec3 vLocalP;
  void main() {
    float d = abs(vUv.y - 0.5) * 2.0;
    if (d > 1.0) discard;
    float core = exp(-d * d * 54.0);
    float sheath = exp(-d * d * 5.8) * 0.28;
    float profile = core * 1.15 + sheath;

    if (uMode > 0.5) {
      float alongFade = pow(clamp(vUv.x, 0.0, 1.0), 2.5);
      vec3 col = mix(vCol, vec3(1.0), clamp(core * 0.88 * vUv.x, 0.0, 1.0));
      gl_FragColor = vec4(col * 1.35, profile * alongFade * vAlpha * uGlobalOpacity);
    } else {
      float shimmer = 0.84 + 0.16 * sin(vUv.x * 12.56 - uTime * 1.45);
      float edgeNoise = sin(vLocalP.x * 4.5 + vLocalP.z * 4.1) * 0.28 + cos(vLocalP.y * 5.0) * 0.16;
      float revealMask = smoothstep(uRevealY - 0.50, uRevealY + 0.45, vWorldY + edgeNoise);
      float frostEdgeGlint = exp(-pow((vWorldY + edgeNoise - uRevealY) * 2.5, 2.0)) * smoothstep(-3.4, -2.2, uRevealY) * 0.45;
      float depthFocus = mix(1.05, 0.22, vDepth);
      vec3 col = mix(vCol, vec3(1.0), clamp(core * 0.65 + frostEdgeGlint, 0.0, 1.0));
      float outA = profile * (shimmer + frostEdgeGlint * 0.6) * depthFocus * vAlpha * uGlobalOpacity * revealMask;
      if (outA < 0.002) discard;
      gl_FragColor = vec4(col * 1.10, outA);
    }
  }
`

const sparkVertexShader = /* glsl */ `
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uScroll;
  uniform float uIntroFade;

  attribute vec3 aVel;
  attribute vec2 aCorner;
  attribute vec3 aCol;
  attribute float aSize;
  attribute float aAlpha;
  attribute float aKind;
  attribute float aPhase;
  attribute float aEnergy;

  varying vec2 vUv;
  varying vec3 vCol;
  varying float vAlpha;
  varying float vKind;
  varying float vEnergy;
  varying float vTwinkle;
  varying float vStretch;
  varying float vBokeh;
  varying float vSpin;
  varying float vPxSize;

  void main() {
    float s = clamp(uScroll, 0.0, 1.0);
    float es = s * s * (3.0 - 2.0 * s);

    vec3 pos = position;
    if (es > 0.001) {
      float ang = es * (0.9 + sin(aPhase) * 0.25);
      float c = cos(ang);
      float sn = sin(ang);
      pos.xy = mat2(c, -sn, sn, c) * pos.xy;
      pos *= mix(1.0, 1.62, es);
      pos.z += es * (1.8 + cos(aPhase * 1.7) * 0.8);
    }

    vec4 vp = modelViewMatrix * vec4(pos, 1.0);
    vec4 cp = projectionMatrix * vp;
    float viewDist = -vp.z;
    float persp = 11.4 / max(3.6, viewDist);

    float coc = clamp(abs(viewDist - 10.2) / 4.2, 0.0, 1.0);
    float isHero = step(0.5, aKind);
    float bokeh = coc * coc * (1.0 - isHero * 0.65);

    vec4 vpVel = modelViewMatrix * vec4(pos + aVel * 0.04, 1.0);
    vec4 cpVel = projectionMatrix * vpVel;
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 screenDelta = (cpVel.xy / max(cpVel.w, 0.001) - cp.xy / max(cp.w, 0.001)) * aspect;
    float speedScreen = length(screenDelta);
    vec2 dir = speedScreen > 0.0004 ? screenDelta / speedScreen : vec2(1.0, 0.0);
    vec2 perp = vec2(-dir.y, dir.x);

    float tw = 0.5 + 0.5 * sin(uTime * 2.2 + aPhase * 4.7);
    float twinkle = mix(0.82, 1.18, tw);

    float stretchFactor = (1.0 - isHero) * (1.0 - bokeh * 0.85) * clamp(speedScreen * 1.8, 0.0, 0.26);
    float basePx = aSize * persp * (1.0 + bokeh * 1.45 + aEnergy * 0.32 + isHero * tw * 0.14);

    vec2 localQuad;
    if (stretchFactor > 0.12 && isHero < 0.5) {
      float halfLen = basePx * (1.0 + stretchFactor * 0.42);
      float halfThick = basePx * max(0.80, 1.0 - stretchFactor * 0.05);
      localQuad = (dir * (aCorner.x * halfLen) + perp * (aCorner.y * halfThick)) / aspect;
    } else {
      localQuad = (aCorner * basePx) / aspect;
    }

    vec2 ndcOffset = localQuad * (2.0 / max(uResolution.y, 1.0));
    gl_Position = cp + vec4(ndcOffset * cp.w, 0.0, 0.0);

    vUv = aCorner * 0.5 + 0.5;
    vCol = aCol * (1.0 + aEnergy * 0.34);
    float dofAtten = 1.0 / (1.0 + bokeh * 1.85);
    vAlpha = aAlpha * dofAtten * uIntroFade * (1.0 - smoothstep(0.52, 1.0, es) * 0.88);
    vKind = aKind;
    vEnergy = aEnergy;
    vTwinkle = twinkle;
    vStretch = clamp(stretchFactor / 0.95, 0.0, 1.0);
    vBokeh = bokeh;
    float spinDir = mod(floor(aPhase * 13.7), 2.0) * 2.0 - 1.0;
    vSpin = uTime * (0.42 + fract(aPhase * 3.17) * 0.78) * spinDir + aPhase * 2.3;
    vPxSize = basePx;
  }
`

const sparkFragmentShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vCol;
  varying float vAlpha;
  varying float vKind;
  varying float vEnergy;
  varying float vTwinkle;
  varying float vStretch;
  varying float vBokeh;
  varying float vSpin;
  varying float vPxSize;

  void main() {
    vec2 p = vUv - vec2(0.5);
    float dist = length(p);
    if (dist > 0.5) discard;

    if (vKind > 0.5) {
      float core = exp(-dist * dist * 165.0);
      float corona = exp(-dist * dist * 26.0) * (0.24 + vEnergy * 0.18);
      float spFall = 4.6 - min(1.4, vEnergy * 1.0);
      float spikeH = exp(-abs(p.y) * 68.0) * exp(-abs(p.x) * (spFall * 0.58));
      float spikeV = exp(-abs(p.x) * 68.0) * exp(-abs(p.y) * (spFall * 1.22));
      float spikes = (spikeH * 1.15 + spikeV * 0.72) * (0.68 + vEnergy * 0.30) * smoothstep(0.5, 0.05, dist);
      // Subtle 6-fold ice-crystal diffraction rays (±60° snowflake micro-glint)
      vec2 hex1 = vec2(p.x * 0.5 + p.y * 0.866, -p.x * 0.866 + p.y * 0.5);
      vec2 hex2 = vec2(p.x * 0.5 - p.y * 0.866,  p.x * 0.866 + p.y * 0.5);
      float diagSpikes = (
        exp(-abs(hex1.y) * 74.0) * exp(-abs(hex1.x) * 11.5) +
        exp(-abs(hex2.y) * 74.0) * exp(-abs(hex2.x) * 11.5)
      ) * 0.34;
      float intensity = (core * 1.25 + corona + spikes + diagSpikes) * vTwinkle;
      vec3 sc = mix(vCol, vec3(1.0), clamp(core * 0.88 + spikes * 0.45, 0.0, 1.0));
      gl_FragColor = vec4(sc * (1.05 + vEnergy * 0.35), clamp(intensity, 0.0, 0.96) * vAlpha);
      return;
    }

    // Rotate into tumbling crystal snowflake coordinates
    float cs = cos(vSpin), sn = sin(vSpin);
    vec2 rp = vec2(p.x * cs - p.y * sn, p.x * sn + p.y * cs);

    // 6-fold hexagonal crystal symmetry fold (60 deg sector)
    float ang = atan(rp.y, rp.x);
    float seg = 1.04719755;
    float a = mod(ang + seg * 0.5, seg) - seg * 0.5;
    vec2 q = vec2(cos(a), abs(sin(a))) * dist;

    // Primary 6 crystal arms + secondary 60-degree dendritic branches + hexagonal ice plate core
    float arm = smoothstep(0.036, 0.008, q.y) * smoothstep(0.47, 0.04, q.x) * smoothstep(-0.01, 0.02, q.x);

    vec2 b1 = q - vec2(0.19, 0.0);
    float t1 = clamp(dot(b1, vec2(0.5, 0.8660254)), 0.0, 0.145);
    float d1 = length(b1 - vec2(0.5, 0.8660254) * t1);
    float branch1 = smoothstep(0.028, 0.006, d1) * smoothstep(0.145, 0.015, t1);

    vec2 b2 = q - vec2(0.32, 0.0);
    float t2 = clamp(dot(b2, vec2(0.5, 0.8660254)), 0.0, 0.095);
    float d2 = length(b2 - vec2(0.5, 0.8660254) * t2);
    float branch2 = smoothstep(0.025, 0.006, d2) * smoothstep(0.095, 0.012, t2);

    float hexPlate = smoothstep(0.125, 0.068, max(q.x, q.x * 0.5 + q.y * 0.8660254));
    float coreGlow = exp(-dist * dist * 58.0);
    float crystalFlake = clamp(arm * 0.95 + (branch1 + branch2) * 0.82 + hexPlate * 0.55 + coreGlow * 0.50, 0.0, 1.0);

    // Tiny micro-frost grains stay razor-sharp sparkles; larger flakes render unmistakable 6-arm ice crystals
    float sharpCore = exp(-dist * dist * 68.0);
    float sharpHalo = exp(-dist * dist * 16.0) * 0.24 * smoothstep(0.5, 0.14, dist);
    float crystalBlend = smoothstep(2.8, 5.4, vPxSize);

    // Out-of-focus foreground cinema bokeh retains faint hexagonal ice-crystal silhouette
    float bokehFlake = smoothstep(0.48, 0.14, dist) * (0.50 + 0.50 * crystalFlake);

    float inFocus = mix(sharpCore * 1.05 + sharpHalo, crystalFlake * 1.15, crystalBlend);
    float profile = mix(inFocus, bokehFlake * 0.86, vBokeh * 0.72);
    float alpha = profile * vTwinkle * vAlpha;
    vec3 sc = mix(vCol, vec3(1.0), clamp(crystalFlake * 0.65 + coreGlow * 0.55 + vEnergy * 0.25, 0.0, 0.98));
    gl_FragColor = vec4(sc * 1.12, alpha);
  }
`

const rippleVertexShader = /* glsl */ `
  attribute vec3 aCol;
  attribute float aAge;
  varying vec2 vUv;
  varying vec3 vCol;
  varying float vAge;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vUv = uv;
    vCol = aCol;
    vAge = aAge;
  }
`

const rippleFragmentShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vCol;
  varying float vAge;
  void main() {
    vec2 p = vUv - vec2(0.5);
    float r = length(p) * 2.0;
    if (r > 1.0) discard;
    float outerR = 0.14 + vAge * 0.82;
    float innerR = max(0.05, outerR - 0.15);
    float ring1 = exp(-pow((r - outerR) * 20.0, 2.0));
    float ring2 = exp(-pow((r - innerR) * 24.0, 2.0)) * 0.32;
    float fade = pow(1.0 - vAge, 2.1);
    float intensity = (ring1 + ring2) * fade * smoothstep(1.0, 0.82, r);
    vec3 col = mix(vCol, vec3(1.0), ring1 * 0.4);
    gl_FragColor = vec4(col * 1.15, intensity * 0.52);
  }
`

const brightFragmentShader = /* glsl */ `
  uniform sampler2D uTex;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(uTex, vUv).rgb;
    float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float soft = smoothstep(0.38, 0.92, lum);
    gl_FragColor = vec4(c * soft, 1.0);
  }
`

const blurFragmentShader = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uDir;
  varying vec2 vUv;
  void main() {
    vec3 sum = texture2D(uTex, vUv).rgb * 0.227027;
    sum += texture2D(uTex, vUv + uDir * 1.384615).rgb * 0.316216;
    sum += texture2D(uTex, vUv - uDir * 1.384615).rgb * 0.316216;
    sum += texture2D(uTex, vUv + uDir * 3.230769).rgb * 0.070270;
    sum += texture2D(uTex, vUv - uDir * 3.230769).rgb * 0.070270;
    gl_FragColor = vec4(sum, 1.0);
  }
`

const compositeFragmentShader = /* glsl */ `
  uniform sampler2D uScene;
  uniform sampler2D uBloomTight;
  uniform sampler2D uBloomWide;
  uniform float uTime;
  varying vec2 vUv;

  vec3 acesFilm(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
  }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  void main() {
    vec2 cOff = (vUv - 0.5) * 0.0016;
    vec3 scene;
    scene.r = texture2D(uScene, vUv + cOff).r;
    scene.g = texture2D(uScene, vUv).g;
    scene.b = texture2D(uScene, vUv - cOff).b;

    vec3 bTight = texture2D(uBloomTight, vUv).rgb;
    vec3 bWide = texture2D(uBloomWide, vUv).rgb;

    vec3 hdr = scene + bTight * 0.38 + bWide * 0.42;
    vec3 mapped = acesFilm(hdr * 1.06);

    vec2 q = vUv - 0.5;
    mapped *= 1.0 - dot(q, q) * 0.22;
    float grain = (hash(vUv * 1280.0 + fract(uTime)) - 0.5) * 0.011;
    gl_FragColor = vec4(clamp(mapped + grain, 0.0, 1.0), 1.0);
  }
`

function getSwarmCount() {
  if (window.innerWidth < 640) return MOBILE_SWARM
  if (window.innerWidth < 1024) return TABLET_SWARM
  return DESKTOP_SWARM
}

export default function EvanPayneStarfield({ language }: { language: Language }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const replayRef = useRef<() => void>(() => undefined)
  const surfaceRef = useRef<HTMLButtonElement>(null)
  const readyRef = useRef(false)
  const [ready, setReady] = useState(false)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const surface = surfaceRef.current
    if (!canvas || !surface) return

    const hero = canvas.closest<HTMLElement>('[data-evan-hero]')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let renderer: THREE.WebGLRenderer

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: false,
        canvas,
        powerPreference: 'high-performance',
      })
    } catch {
      setFallback(true)
      return
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.autoClear = false

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 90)
    camera.position.set(0, 0, 11.4)

    const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const fullQuadGeo = new THREE.PlaneGeometry(2, 2)

    const backdropScene = new THREE.Scene()
    const backdropMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      fragmentShader: backdropFragmentShader,
      uniforms: {
        uForm: { value: reducedMotion ? 1 : 0 },
        uPulse: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uScroll: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: quadVertexShader,
    })
    backdropScene.add(new THREE.Mesh(fullQuadGeo, backdropMat))

    const brightScene = new THREE.Scene()
    const brightMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      fragmentShader: brightFragmentShader,
      uniforms: { uTex: { value: null } },
      vertexShader: quadVertexShader,
    })
    brightScene.add(new THREE.Mesh(fullQuadGeo, brightMat))

    const blurScene = new THREE.Scene()
    const blurMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      fragmentShader: blurFragmentShader,
      uniforms: { uDir: { value: new THREE.Vector2(0, 0) }, uTex: { value: null } },
      vertexShader: quadVertexShader,
    })
    blurScene.add(new THREE.Mesh(fullQuadGeo, blurMat))

    const compositeScene = new THREE.Scene()
    const compositeMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      fragmentShader: compositeFragmentShader,
      uniforms: {
        uBloomTight: { value: null },
        uBloomWide: { value: null },
        uScene: { value: null },
        uTime: { value: 0 },
      },
      vertexShader: quadVertexShader,
    })
    compositeScene.add(new THREE.Mesh(fullQuadGeo, compositeMat))

    const rtOpts: THREE.RenderTargetOptions = {
      depthBuffer: false,
      magFilter: THREE.LinearFilter,
      minFilter: THREE.LinearFilter,
      stencilBuffer: false,
    }
    const sceneRT = new THREE.WebGLRenderTarget(2, 2, rtOpts)
    const bloomA = new THREE.WebGLRenderTarget(2, 2, rtOpts)
    const bloomB = new THREE.WebGLRenderTarget(2, 2, rtOpts)
    const wideA = new THREE.WebGLRenderTarget(2, 2, rtOpts)
    const wideB = new THREE.WebGLRenderTarget(2, 2, rtOpts)

    const group = new THREE.Group()
    group.rotation.set(0.24, 0.42, 0.05)
    scene.add(group)

    const dodeca = buildDodecahedron(DODECA_RADIUS)
    const random = createSeededRandom(20261128)
    const gaussian = createGaussian(random)

    // 1) Chromatic Dispersion Crystal Dodecahedron Shell
    const glassPositions: number[] = []
    const glassNormals: number[] = []
    for (const face of dodeca.faces) {
      const v0 = face.verts[0]
      for (let k = 1; k < 4; k += 1) {
        const v1 = face.verts[k]
        const v2 = face.verts[k + 1]
        glassPositions.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z)
        glassNormals.push(
          face.normal.x, face.normal.y, face.normal.z,
          face.normal.x, face.normal.y, face.normal.z,
          face.normal.x, face.normal.y, face.normal.z
        )
      }
    }
    const glassGeo = new THREE.BufferGeometry()
    glassGeo.setAttribute('position', new THREE.Float32BufferAttribute(glassPositions, 3))
    glassGeo.setAttribute('normal', new THREE.Float32BufferAttribute(glassNormals, 3))
    const glassMat = new THREE.ShaderMaterial({
      blending: THREE.NormalBlending,
      depthTest: false,
      depthWrite: false,
      fragmentShader: glassFragmentShader,
      side: THREE.DoubleSide,
      transparent: true,
      uniforms: {
        uOpacity: { value: reducedMotion ? 1 : 0 },
        uRevealY: { value: reducedMotion ? -4.0 : 3.4 },
        uScroll: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: glassVertexShader,
    })
    group.add(new THREE.Mesh(glassGeo, glassMat))

    // 2) 30 Laser-Etched Optical Fiber Edges
    const edgeCount = dodeca.edges.length
    const ePos = new Float32Array(edgeCount * 4 * 3)
    const eNext = new Float32Array(edgeCount * 4 * 3)
    const eSide = new Float32Array(edgeCount * 4)
    const eAlong = new Float32Array(edgeCount * 4)
    const eWidth = new Float32Array(edgeCount * 4)
    const eCol = new Float32Array(edgeCount * 4 * 3)
    const eAlpha = new Float32Array(edgeCount * 4)
    const eIdx = new Uint16Array(edgeCount * 6)

    dodeca.edges.forEach(([a, b], idx) => {
      const va = dodeca.vertices[a]
      const vb = dodeca.vertices[b]
      const base = idx * 4
      const pts = [
        { along: 0, p: va, side: -1 },
        { along: 0, p: va, side: 1 },
        { along: 1, p: vb, side: -1 },
        { along: 1, p: vb, side: 1 },
      ]
      pts.forEach((pt, k) => {
        const vi = base + k
        ePos[vi * 3] = pt.p.x
        ePos[vi * 3 + 1] = pt.p.y
        ePos[vi * 3 + 2] = pt.p.z
        eNext[vi * 3] = pt.along === 0 ? vb.x : vb.x + (vb.x - va.x)
        eNext[vi * 3 + 1] = pt.along === 0 ? vb.y : vb.y + (vb.y - va.y)
        eNext[vi * 3 + 2] = pt.along === 0 ? vb.z : vb.z + (vb.z - va.z)
        eSide[vi] = pt.side
        eAlong[vi] = pt.along
        eWidth[vi] = 2.35
        eCol[vi * 3] = 0.8
        eCol[vi * 3 + 1] = 0.89
        eCol[vi * 3 + 2] = 1.0
        eAlpha[vi] = 0.46
      })
      const io = idx * 6
      eIdx[io] = base
      eIdx[io + 1] = base + 1
      eIdx[io + 2] = base + 2
      eIdx[io + 3] = base + 1
      eIdx[io + 4] = base + 3
      eIdx[io + 5] = base + 2
    })
    const edgeRibbonGeo = new THREE.BufferGeometry()
    edgeRibbonGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3))
    edgeRibbonGeo.setAttribute('aNext', new THREE.BufferAttribute(eNext, 3))
    edgeRibbonGeo.setAttribute('aSide', new THREE.BufferAttribute(eSide, 1))
    edgeRibbonGeo.setAttribute('aAlong', new THREE.BufferAttribute(eAlong, 1))
    edgeRibbonGeo.setAttribute('aWidth', new THREE.BufferAttribute(eWidth, 1))
    edgeRibbonGeo.setAttribute('aCol', new THREE.BufferAttribute(eCol, 3))
    edgeRibbonGeo.setAttribute('aAlpha', new THREE.BufferAttribute(eAlpha, 1))
    edgeRibbonGeo.setIndex(new THREE.BufferAttribute(eIdx, 1))
    const edgeRibbonMat = new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      fragmentShader: ribbonFragmentShader,
      side: THREE.DoubleSide,
      transparent: true,
      uniforms: {
        uGlobalOpacity: { value: reducedMotion ? 0.46 : 0 },
        uMode: { value: 0 },
        uRevealY: { value: reducedMotion ? -4.0 : 3.4 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uScroll: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: ribbonVertexShader,
    })
    group.add(new THREE.Mesh(edgeRibbonGeo, edgeRibbonMat))

    // 3) Snowfall-Reveal 3D Particle System (Ambient Snow + Impact Flakes + Surface Frost Nucleation)
    const pureWhite = new THREE.Color('#fffcfa')
    const coolWhite = new THREE.Color('#e3f0ff')
    const iceBlue = new THREE.Color('#94ccff')
    const champagne = new THREE.Color('#ffe0b8')

    const swarmCount = getSwarmCount()
    const structureCount = Math.floor(swarmCount * 0.72)
    const vertexHubCount = 20
    const heroEdgeCount = Math.floor(structureCount * 0.048)
    const faceFrostCount = Math.floor(structureCount * 0.22)

    const targetPos = new Float32Array(swarmCount * 3)
    const targetNorm = new Float32Array(swarmCount * 3)
    // 0 = surface frost nucleation (appears organically on contact), 1 = endless uniform ambient snow, 2 = falling impact snowflake
    const pRole = new Uint8Array(swarmCount)
    const pLandTime = new Float32Array(swarmCount)
    const pFallSpeed = new Float32Array(swarmCount)
    const pSwayAmpX = new Float32Array(swarmCount)
    const pSwayAmpZ = new Float32Array(swarmCount)
    const pSwayFreq = new Float32Array(swarmCount)
    const pWindDriftX = new Float32Array(swarmCount)
    const pAmbStart = new Float32Array(swarmCount * 3)

    const simPos = new Float32Array(swarmCount * 3)
    const simVel = new Float32Array(swarmCount * 3)
    const simEdge = new Int16Array(swarmCount)
    const simVert = new Int16Array(swarmCount)
    const simDisrupt = new Float32Array(swarmCount)
    const simKind = new Float32Array(swarmCount)
    const simPhase = new Float32Array(swarmCount)
    const pBaseSize = new Float32Array(swarmCount)
    const pBaseAlpha = new Float32Array(swarmCount)

    const qCenter = new Float32Array(swarmCount * 4 * 3)
    const qVel = new Float32Array(swarmCount * 4 * 3)
    const qCorner = new Float32Array(swarmCount * 4 * 2)
    const qCol = new Float32Array(swarmCount * 4 * 3)
    const qSize = new Float32Array(swarmCount * 4)
    const qAlpha = new Float32Array(swarmCount * 4)
    const qKind = new Float32Array(swarmCount * 4)
    const qPhase = new Float32Array(swarmCount * 4)
    const qEnergy = new Float32Array(swarmCount * 4)
    const qIdx = new Uint16Array(swarmCount * 6)
    const corners: Array<[number, number]> = [[-1, -1], [1, -1], [1, 1], [-1, 1]]

    const initRotWindProj = (x: number, y: number, z: number) => {
      const cx = Math.cos(0.24)
      const sx = Math.sin(0.24)
      const cy = Math.cos(0.75)
      const sy = Math.sin(0.75)
      const x1 = x * cy + z * sy
      const z1 = -x * sy + z * cy
      const y2 = y * cx - z1 * sx
      return y2 - x1 * 0.22
    }

    const GLOBAL_WIND_X = 0.34

    for (let i = 0; i < swarmCount; i += 1) {
      simPhase[i] = random() * Math.PI * 2
      simEdge[i] = -1
      simVert[i] = -1

      let tx = 0
      let ty = 0
      let tz = 0
      let kind = 0
      let sz = 2.0
      let alpha = 0.8
      let col = coolWhite
      let role = 0

      if (i >= structureCount) {
        // ROLE 1: Uniform full-viewport deep-night snowfall
        role = 1
        kind = 0
        const depthLayer = random()
        const wx = (random() - 0.5) * 20.0
        const wy = (random() - 0.5) * 13.5
        const wz = depthLayer < 0.24 ? 2.2 + random() * 2.5 : -5.2 + random() * 7.6
        pAmbStart[i * 3] = wx
        pAmbStart[i * 3 + 1] = wy
        pAmbStart[i * 3 + 2] = wz
        sz = depthLayer < 0.24 ? 7.6 + random() * 6.2 : depthLayer < 0.68 ? 4.4 + random() * 4.2 : 2.1 + random() * 2.0
        alpha = depthLayer < 0.24 ? 0.48 + random() * 0.28 : 0.42 + random() * 0.38
        pFallSpeed[i] = 0.65 + random() * 0.68 + (depthLayer < 0.24 ? 0.3 : 0)
        pSwayAmpX[i] = 0.28 + random() * 0.48
        pSwayAmpZ[i] = 0.18 + random() * 0.34
        pSwayFreq[i] = 0.45 + random() * 0.62
        pWindDriftX[i] = GLOBAL_WIND_X + (random() - 0.5) * 0.14
        const cr = random()
        col = cr < 0.56 ? pureWhite : cr < 0.86 ? coolWhite : iceBlue
      } else {
        if (i < vertexHubCount) {
          const v = dodeca.vertices[i]
          tx = v.x
          ty = v.y
          tz = v.z
          simVert[i] = i
          kind = 1
          sz = 18.0 + random() * 4.0
          alpha = 0.86
          col = i % 5 === 0 ? champagne : i % 2 === 0 ? pureWhite : iceBlue
          role = 0
        } else if (i < vertexHubCount + heroEdgeCount) {
          kind = 1
          const ei = i % 30
          const [ea, eb] = dodeca.edges[ei]
          const t = 0.14 + random() * 0.72
          simEdge[i] = ei
          const va = dodeca.vertices[ea]
          const vb = dodeca.vertices[eb]
          tx = va.x + (vb.x - va.x) * t + gaussian() * 0.025
          ty = va.y + (vb.y - va.y) * t + gaussian() * 0.025
          tz = va.z + (vb.z - va.z) * t + gaussian() * 0.025
          sz = 8.0 + random() * 4.8
          alpha = 0.62 + random() * 0.24
          const r = random()
          col = r < 0.52 ? pureWhite : r < 0.84 ? iceBlue : r < 0.94 ? coolWhite : champagne
          role = 0
        } else if (i < vertexHubCount + heroEdgeCount + faceFrostCount) {
          kind = 0
          const face = dodeca.faces[i % 12]
          const triIdx = Math.floor(random() * 5)
          const vA = face.verts[triIdx]
          const vB = face.verts[(triIdx + 1) % 5]
          const r1 = 0.22 + Math.sqrt(random()) * 0.78
          const r2 = random()
          const w0 = 1 - r1
          const w1 = r1 * (1 - r2)
          const w2 = r1 * r2
          const lift = 0.014 + random() * 0.04
          tx = face.center.x * w0 + vA.x * w1 + vB.x * w2 + face.normal.x * lift
          ty = face.center.y * w0 + vA.y * w1 + vB.y * w2 + face.normal.y * lift
          tz = face.center.z * w0 + vA.z * w1 + vB.z * w2 + face.normal.z * lift
          sz = 1.2 + Math.pow(random(), 2.1) * 2.1
          alpha = 0.25 + random() * 0.36
          const cr = random()
          col = cr < 0.56 ? pureWhite : cr < 0.86 ? coolWhite : iceBlue
          role = random() < 0.22 ? 2 : 0
        } else {
          kind = 0
          if (random() < 0.12) {
            const vi = Math.floor(random() * 20)
            const v = dodeca.vertices[vi]
            simVert[i] = vi
            const sp = 0.045 + Math.pow(random(), 2) * 0.13
            tx = v.x + gaussian() * sp
            ty = v.y + gaussian() * sp
            tz = v.z + gaussian() * sp
            sz = 1.45 + Math.pow(random(), 2.3) * 2.8
            alpha = 0.46 + random() * 0.38
            role = random() < 0.16 ? 2 : 0
          } else {
            const ei = i % 30
            const [ea, eb] = dodeca.edges[ei]
            const t = random()
            simEdge[i] = ei
            const va = dodeca.vertices[ea]
            const vb = dodeca.vertices[eb]
            const isMicroDust = random() < 0.52
            const sp = isMicroDust ? 0.09 : 0.026
            tx = va.x + (vb.x - va.x) * t + gaussian() * sp
            ty = va.y + (vb.y - va.y) * t + gaussian() * sp
            tz = va.z + (vb.z - va.z) * t + gaussian() * sp
            sz = isMicroDust ? 1.1 + Math.pow(random(), 2.0) * 1.55 : 1.7 + Math.pow(random(), 2.5) * 3.0
            alpha = isMicroDust ? 0.26 + random() * 0.34 : 0.54 + random() * 0.42
            role = !isMicroDust && random() < 0.24 ? 2 : 0
          }
          const cr = random()
          col = cr < 0.52 ? pureWhite : cr < 0.8 ? coolWhite : cr < 0.93 ? iceBlue : champagne
        }

        const o = i * 3
        targetPos[o] = tx
        targetPos[o + 1] = ty
        targetPos[o + 2] = tz
        const nLen = Math.hypot(tx, ty, tz) || 1
        targetNorm[o] = tx / nLen
        targetNorm[o + 1] = ty / nLen
        targetNorm[o + 2] = tz / nLen

        const wProj = initRotWindProj(tx, ty, tz)
        const topDown = Math.max(0, Math.min(1, (DODECA_RADIUS * 1.15 - wProj) / (2.3 * DODECA_RADIUS)))
        const jitter = (random() - 0.5) * 0.85
        pLandTime[i] = Math.max(0.55, Math.min(4.95, 0.72 + topDown * 3.65 + jitter))
        pFallSpeed[i] = 0.78 + random() * 0.62
        pSwayAmpX[i] = 0.22 + random() * 0.36
        pSwayAmpZ[i] = 0.16 + random() * 0.28
        pSwayFreq[i] = 0.52 + random() * 0.62
        pWindDriftX[i] = GLOBAL_WIND_X + (random() - 0.5) * 0.1
      }

      pRole[i] = role
      simKind[i] = kind
      pBaseSize[i] = sz
      pBaseAlpha[i] = alpha

      const base = i * 4
      for (let k = 0; k < 4; k += 1) {
        const vi = base + k
        qCorner[vi * 2] = corners[k][0]
        qCorner[vi * 2 + 1] = corners[k][1]
        qCol[vi * 3] = col.r
        qCol[vi * 3 + 1] = col.g
        qCol[vi * 3 + 2] = col.b
        qSize[vi] = sz
        qAlpha[vi] = role === 0 && !reducedMotion ? 0.0 : alpha
        qKind[vi] = kind
        qPhase[vi] = simPhase[i]
      }
      const io = i * 6
      qIdx[io] = base
      qIdx[io + 1] = base + 1
      qIdx[io + 2] = base + 2
      qIdx[io + 3] = base
      qIdx[io + 4] = base + 2
      qIdx[io + 5] = base + 3
    }

    const evalSnowfallParticle = (
      i: number,
      tSec: number,
      rMat: Float32Array,
      outArr: Float32Array,
      outOff: number
    ) => {
      const o = i * 3
      const ph = simPhase[i]
      const role = pRole[i]

      if (role === 1) {
        const spanX = 20.0
        const spanY = 13.5
        const rawY = pAmbStart[o + 1] - tSec * pFallSpeed[i]
        const rawX = pAmbStart[o] + tSec * pWindDriftX[i]
        const wy = ((((rawY + spanY * 0.5) % spanY) + spanY) % spanY) - spanY * 0.5
        const wx =
          ((((rawX + spanX * 0.5) % spanX) + spanX) % spanX) -
          spanX * 0.5 +
          Math.sin(tSec * pSwayFreq[i] + ph) * pSwayAmpX[i]
        const wz = pAmbStart[o + 2] + Math.cos(tSec * pSwayFreq[i] * 0.82 + ph) * pSwayAmpZ[i]
        outArr[outOff] = rMat[0] * wx + rMat[3] * wy + rMat[6] * wz
        outArr[outOff + 1] = rMat[1] * wx + rMat[4] * wy + rMat[7] * wz
        outArr[outOff + 2] = rMat[2] * wx + rMat[5] * wy + rMat[8] * wz
        return 0
      }

      const tLand = pLandTime[i]
      const tx = targetPos[o]
      const ty = targetPos[o + 1]
      const tz = targetPos[o + 2]

      if (role === 0) {
        outArr[outOff] = tx
        outArr[outOff + 1] = ty
        outArr[outOff + 2] = tz
        if (tSec < tLand - 0.15) return 0
        const since = tSec - tLand
        return Math.exp(-Math.pow(since / 0.36, 2)) * 0.72
      }

      if (tSec < tLand) {
        const rem = tLand - tSec
        const swayEnv = smoothstep(0, 1.1, rem)
        const wxT = rMat[0] * tx + rMat[1] * ty + rMat[2] * tz
        const wyT = rMat[3] * tx + rMat[4] * ty + rMat[5] * tz
        const wzT = rMat[6] * tx + rMat[7] * ty + rMat[8] * tz

        const wx = wxT - pWindDriftX[i] * rem + Math.sin(tSec * pSwayFreq[i] + ph) * pSwayAmpX[i] * swayEnv
        const wy = wyT + rem * pFallSpeed[i]
        const wz = wzT + Math.cos(tSec * pSwayFreq[i] * 0.85 + ph * 1.3) * pSwayAmpZ[i] * swayEnv

        outArr[outOff] = rMat[0] * wx + rMat[3] * wy + rMat[6] * wz
        outArr[outOff + 1] = rMat[1] * wx + rMat[4] * wy + rMat[7] * wz
        outArr[outOff + 2] = rMat[2] * wx + rMat[5] * wy + rMat[8] * wz
        return 0
      }

      const since = tSec - tLand
      const settle = Math.exp(-since * 9.0) * Math.sin(since * 16.0) * 0.025
      outArr[outOff] = tx + targetNorm[o] * settle
      outArr[outOff + 1] = ty + targetNorm[o + 1] * settle
      outArr[outOff + 2] = tz + targetNorm[o + 2] * settle
      return Math.exp(-Math.pow(since / 0.32, 2)) * 0.92
    }

    const qCenterAttr = new THREE.BufferAttribute(qCenter, 3)
    qCenterAttr.setUsage(THREE.DynamicDrawUsage)
    const qVelAttr = new THREE.BufferAttribute(qVel, 3)
    qVelAttr.setUsage(THREE.DynamicDrawUsage)
    const qSizeAttr = new THREE.BufferAttribute(qSize, 1)
    qSizeAttr.setUsage(THREE.DynamicDrawUsage)
    const qAlphaAttr = new THREE.BufferAttribute(qAlpha, 1)
    qAlphaAttr.setUsage(THREE.DynamicDrawUsage)
    const qEnergyAttr = new THREE.BufferAttribute(qEnergy, 1)
    qEnergyAttr.setUsage(THREE.DynamicDrawUsage)

    const sparkGeo = new THREE.BufferGeometry()
    sparkGeo.setAttribute('position', qCenterAttr)
    sparkGeo.setAttribute('aVel', qVelAttr)
    sparkGeo.setAttribute('aCorner', new THREE.BufferAttribute(qCorner, 2))
    sparkGeo.setAttribute('aCol', new THREE.BufferAttribute(qCol, 3))
    sparkGeo.setAttribute('aSize', qSizeAttr)
    sparkGeo.setAttribute('aAlpha', qAlphaAttr)
    sparkGeo.setAttribute('aKind', new THREE.BufferAttribute(qKind, 1))
    sparkGeo.setAttribute('aPhase', new THREE.BufferAttribute(qPhase, 1))
    sparkGeo.setAttribute('aEnergy', qEnergyAttr)
    sparkGeo.setIndex(new THREE.BufferAttribute(qIdx, 1))

    const tmpRotMat4 = new THREE.Matrix4()
    const rMat = new Float32Array(9)

    const sparkMat = new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      fragmentShader: sparkFragmentShader,
      side: THREE.DoubleSide,
      transparent: true,
      uniforms: {
        uIntroFade: { value: reducedMotion ? 1 : 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uScroll: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: sparkVertexShader,
    })
    const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat)
    sparkMesh.frustumCulled = false
    group.add(sparkMesh)

    // 4) Tapered Comet-Tail Signal Packets
    type Packet = { color: THREE.Color; from: number; prev: number; speed: number; t: number; to: number }
    const packets: Packet[] = Array.from({ length: PACKET_COUNT }, (_, idx) => {
      const from = Math.floor(random() * 20)
      const nb = dodeca.adj[from]
      return {
        color: idx % 3 === 0 ? champagne : iceBlue,
        from,
        prev: -1,
        speed: 0.68 + random() * 0.65,
        t: random(),
        to: nb[Math.floor(random() * nb.length)],
      }
    })
    const pVertPerPkt = (PACKET_SEGS + 1) * 2
    const pTotalVerts = PACKET_COUNT * pVertPerPkt
    const pPos = new Float32Array(pTotalVerts * 3)
    const pNext = new Float32Array(pTotalVerts * 3)
    const pSide = new Float32Array(pTotalVerts)
    const pAlong = new Float32Array(pTotalVerts)
    const pWidth = new Float32Array(pTotalVerts)
    const pCol = new Float32Array(pTotalVerts * 3)
    const pAlpha = new Float32Array(pTotalVerts)
    const pIdx = new Uint16Array(PACKET_COUNT * PACKET_SEGS * 6)

    for (let p = 0; p < PACKET_COUNT; p += 1) {
      const col = packets[p].color
      const vBase = p * pVertPerPkt
      for (let s = 0; s <= PACKET_SEGS; s += 1) {
        const frac = s / PACKET_SEGS
        for (let sideIdx = 0; sideIdx < 2; sideIdx += 1) {
          const vi = vBase + s * 2 + sideIdx
          pSide[vi] = sideIdx === 0 ? -1 : 1
          pAlong[vi] = frac
          pWidth[vi] = 0.85 + frac * 3.1
          pCol[vi * 3] = col.r
          pCol[vi * 3 + 1] = col.g
          pCol[vi * 3 + 2] = col.b
          pAlpha[vi] = 0.88
        }
      }
      for (let s = 0; s < PACKET_SEGS; s += 1) {
        const io = (p * PACKET_SEGS + s) * 6
        const b = vBase + s * 2
        pIdx[io] = b
        pIdx[io + 1] = b + 1
        pIdx[io + 2] = b + 2
        pIdx[io + 3] = b + 1
        pIdx[io + 4] = b + 3
        pIdx[io + 5] = b + 2
      }
    }
    const pPosAttr = new THREE.BufferAttribute(pPos, 3)
    pPosAttr.setUsage(THREE.DynamicDrawUsage)
    const pNextAttr = new THREE.BufferAttribute(pNext, 3)
    pNextAttr.setUsage(THREE.DynamicDrawUsage)
    const packetRibbonGeo = new THREE.BufferGeometry()
    packetRibbonGeo.setAttribute('position', pPosAttr)
    packetRibbonGeo.setAttribute('aNext', pNextAttr)
    packetRibbonGeo.setAttribute('aSide', new THREE.BufferAttribute(pSide, 1))
    packetRibbonGeo.setAttribute('aAlong', new THREE.BufferAttribute(pAlong, 1))
    packetRibbonGeo.setAttribute('aWidth', new THREE.BufferAttribute(pWidth, 1))
    packetRibbonGeo.setAttribute('aCol', new THREE.BufferAttribute(pCol, 3))
    packetRibbonGeo.setAttribute('aAlpha', new THREE.BufferAttribute(pAlpha, 1))
    packetRibbonGeo.setIndex(new THREE.BufferAttribute(pIdx, 1))
    const packetRibbonMat = edgeRibbonMat.clone()
    packetRibbonMat.uniforms = {
      uGlobalOpacity: { value: 0 },
      uMode: { value: 1 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uScroll: { value: 0 },
      uTime: { value: 0 },
    }
    const packetRibbonMesh = new THREE.Mesh(packetRibbonGeo, packetRibbonMat)
    packetRibbonMesh.frustumCulled = false
    group.add(packetRibbonMesh)

    // 5) Analytical SDF Dual-Ring Optical Ripples
    type Ripple = { age: number; color: THREE.Color; maxAge: number; vIdx: number }
    const ripples: Ripple[] = []
    const vertexEnergy = new Float32Array(20)
    const rPos = new Float32Array(MAX_RIPPLES * 4 * 3)
    const rUv = new Float32Array(MAX_RIPPLES * 4 * 2)
    const rCol = new Float32Array(MAX_RIPPLES * 4 * 3)
    const rAge = new Float32Array(MAX_RIPPLES * 4)
    const rIdx = new Uint16Array(MAX_RIPPLES * 6)
    const quadUvs: Array<[number, number]> = [[0, 0], [1, 0], [1, 1], [0, 1]]
    for (let i = 0; i < MAX_RIPPLES; i += 1) {
      const b = i * 4
      for (let k = 0; k < 4; k += 1) {
        rUv[(b + k) * 2] = quadUvs[k][0]
        rUv[(b + k) * 2 + 1] = quadUvs[k][1]
      }
      const io = i * 6
      rIdx[io] = b
      rIdx[io + 1] = b + 1
      rIdx[io + 2] = b + 2
      rIdx[io + 3] = b
      rIdx[io + 4] = b + 2
      rIdx[io + 5] = b + 3
    }
    const rPosAttr = new THREE.BufferAttribute(rPos, 3)
    rPosAttr.setUsage(THREE.DynamicDrawUsage)
    const rColAttr = new THREE.BufferAttribute(rCol, 3)
    rColAttr.setUsage(THREE.DynamicDrawUsage)
    const rAgeAttr = new THREE.BufferAttribute(rAge, 1)
    rAgeAttr.setUsage(THREE.DynamicDrawUsage)
    const rippleGeo = new THREE.BufferGeometry()
    rippleGeo.setAttribute('position', rPosAttr)
    rippleGeo.setAttribute('uv', new THREE.BufferAttribute(rUv, 2))
    rippleGeo.setAttribute('aCol', rColAttr)
    rippleGeo.setAttribute('aAge', rAgeAttr)
    rippleGeo.setIndex(new THREE.BufferAttribute(rIdx, 1))
    rippleGeo.setDrawRange(0, 0)
    const rippleMat = new THREE.ShaderMaterial({
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      fragmentShader: rippleFragmentShader,
      side: THREE.DoubleSide,
      transparent: true,
      vertexShader: rippleVertexShader,
    })
    const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat)
    rippleMesh.frustumCulled = false
    group.add(rippleMesh)

    const vertexBases = dodeca.vertices.map((v) => {
      const n = v.clone().normalize()
      const ref = Math.abs(n.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
      const u = new THREE.Vector3().crossVectors(ref, n).normalize()
      const w = new THREE.Vector3().crossVectors(n, u)
      return { u, w }
    })

    const spawnRipple = (vIdx: number, color: THREE.Color) => {
      if (ripples.length >= MAX_RIPPLES) ripples.shift()
      ripples.push({ age: 0, color, maxAge: 0.95, vIdx })
    }

    const invGroupQuat = new THREE.Quaternion()
    const currentRotation = { x: 0, y: 0 }
    const targetRotation = { x: 0, y: 0 }
    const pointerCurrent = new THREE.Vector2()
    const pointerTarget = new THREE.Vector2()
    const pointerLocal = new THREE.Vector3()
    const tmpPrev = new Float32Array(3)
    let animationFrame = 0
    let animationStart = performance.now()
    let previousTime = animationStart
    let pointerInfluence = 0
    let pointerInfluenceTarget = 0
    let pointerPress = 0
    let pointerPressTarget = 0
    let sceneScale = 1
    let scrollProgress = 0
    let viewHeight = 1
    let viewWidth = 1
    let visible = true
    let dragging = false
    let lastPointerX = 0
    let lastPointerY = 0
    let idleSpinY = 0
    let interactiveUnlocked = reducedMotion
    let physicsSeeded = reducedMotion
    let fieldPulse = 0

    if (reducedMotion) {
      for (let i = 0; i < swarmCount; i += 1) {
        const o = i * 3
        simPos[o] = targetPos[o]
        simPos[o + 1] = targetPos[o + 1]
        simPos[o + 2] = targetPos[o + 2]
      }
    }

    surface.dataset.interactive = reducedMotion ? 'true' : 'false'

    const renderFrame = (time: number) => {
      const dt = Math.min((time - previousTime) / 1000, 0.045)
      const elapsed = (time - animationStart) / 1000
      previousTime = time

      const introFade = reducedMotion ? 1 : smootherstep(elapsed / 0.65)
      const formEnv = reducedMotion ? 1 : smootherstep((elapsed - 2.9) / 1.8)
      const interactionGate = reducedMotion
        ? 1
        : smoothstep(FORMATION_LOCK_TIME, FORMATION_LOCK_TIME + 0.55, elapsed)
      const nowInteractive = interactionGate > 0.05
      if (nowInteractive !== interactiveUnlocked) {
        interactiveUnlocked = nowInteractive
        surface.dataset.interactive = nowInteractive ? 'true' : 'false'
      }
      fieldPulse = Math.max(0, fieldPulse - dt * 0.85)

      if (!reducedMotion && hero) {
        const scrollDistance = Math.max(hero.offsetHeight - window.innerHeight, 1)
        const nextScroll = THREE.MathUtils.clamp(-hero.getBoundingClientRect().top / scrollDistance, 0, 1)
        scrollProgress += (nextScroll - scrollProgress) * (1 - Math.exp(-5.5 * dt))
        hero.style.setProperty('--hero-scroll', scrollProgress.toFixed(4))
        hero.style.setProperty(
          '--hero-interface-opacity',
          THREE.MathUtils.clamp(1 - scrollProgress * 1.35, 0, 1).toFixed(4)
        )
        hero.style.setProperty('--hero-interface-y', `${(-scrollProgress * 48).toFixed(2)}px`)
      }

      backdropMat.uniforms.uTime.value = elapsed
      backdropMat.uniforms.uPulse.value = fieldPulse
      backdropMat.uniforms.uForm.value = formEnv
      backdropMat.uniforms.uScroll.value = scrollProgress
      glassMat.uniforms.uScroll.value = scrollProgress
      glassMat.uniforms.uTime.value = elapsed
      edgeRibbonMat.uniforms.uTime.value = elapsed
      edgeRibbonMat.uniforms.uScroll.value = scrollProgress
      packetRibbonMat.uniforms.uTime.value = elapsed
      packetRibbonMat.uniforms.uScroll.value = scrollProgress
      sparkMat.uniforms.uTime.value = elapsed
      sparkMat.uniforms.uScroll.value = scrollProgress
      sparkMat.uniforms.uIntroFade.value = introFade
      compositeMat.uniforms.uTime.value = elapsed

      const damping = 1 - Math.exp(-4.8 * dt)
      const pointerDamp = 1 - Math.exp(-8.5 * dt)
      currentRotation.x += (targetRotation.x - currentRotation.x) * damping
      currentRotation.y += (targetRotation.y - currentRotation.y) * damping
      pointerCurrent.lerp(pointerTarget, pointerDamp)
      pointerInfluence += (pointerInfluenceTarget * interactionGate - pointerInfluence) * pointerDamp
      pointerPress += (pointerPressTarget * interactionGate - pointerPress) * pointerDamp

      if (!reducedMotion && !dragging) idleSpinY += dt * 0.14
      const pointerTiltX = (pointerCurrent.y / Math.max(viewHeight, 1)) * pointerInfluence * 0.08 * interactionGate
      const pointerTiltY = (pointerCurrent.x / Math.max(viewWidth, 1)) * pointerInfluence * 0.1 * interactionGate
      group.rotation.x = 0.24 + currentRotation.x - pointerTiltX + (reducedMotion ? 0 : Math.sin(elapsed * 0.22) * 0.04)
      group.rotation.y = 0.42 + idleSpinY + currentRotation.y + pointerTiltY
      group.rotation.z = 0.05 + (reducedMotion ? 0 : Math.cos(elapsed * 0.17) * 0.03)
      group.updateMatrixWorld()

      pointerLocal.set(pointerCurrent.x, pointerCurrent.y, 0.85)
      invGroupQuat.copy(group.quaternion).invert()
      pointerLocal.applyQuaternion(invGroupQuat)

      const scrollKeep = Math.max(0, 1 - scrollProgress * 1.25)

      for (let v = 0; v < 20; v += 1) {
        vertexEnergy[v] = Math.max(0, vertexEnergy[v] - dt * 1.35)
      }

      tmpRotMat4.makeRotationFromQuaternion(group.quaternion)
      const me = tmpRotMat4.elements
      rMat[0] = me[0]; rMat[1] = me[4]; rMat[2] = me[8]
      rMat[3] = me[1]; rMat[4] = me[5]; rMat[5] = me[9]
      rMat[6] = me[2]; rMat[7] = me[6]; rMat[8] = me[10]

      const formed = reducedMotion || elapsed >= FORMATION_LOCK_TIME
      if (formed && !physicsSeeded) {
        physicsSeeded = true
        for (let i = 0; i < structureCount; i += 1) {
          const o = i * 3
          simPos[o] = targetPos[o]
          simPos[o + 1] = targetPos[o + 1]
          simPos[o + 2] = targetPos[o + 2]
          simVel[o] = 0
          simVel[o + 1] = 0
          simVel[o + 2] = 0
        }
      }

      const perturbActive =
        !reducedMotion && formed && interactionGate > 0.05 && pointerInfluence > 0.02 && !dragging && scrollKeep > 0.1
      const pRad = 1.45 + pointerPress * 0.35
      const pRadSq = pRad * pRad
      let perturbedAny = false

      for (let i = 0; i < swarmCount; i += 1) {
        const o = i * 3
        let px = 0
        let py = 0
        let pz = 0
        let vx = 0
        let vy = 0
        let vz = 0
        let landFlash = 0

        if (pRole[i] === 1 || !formed) {
          const evalT = reducedMotion ? 8.0 : elapsed
          landFlash = evalSnowfallParticle(i, evalT, rMat, simPos, o)
          evalSnowfallParticle(i, Math.max(0, evalT - 0.016), rMat, tmpPrev, 0)
          px = simPos[o]
          py = simPos[o + 1]
          pz = simPos[o + 2]
          vx = (px - tmpPrev[0]) / 0.016
          vy = (py - tmpPrev[1]) / 0.016
          vz = (pz - tmpPrev[2]) / 0.016
          simVel[o] = vx
          simVel[o + 1] = vy
          simVel[o + 2] = vz
        } else {
          px = simPos[o]
          py = simPos[o + 1]
          pz = simPos[o + 2]
          vx = simVel[o]
          vy = simVel[o + 1]
          vz = simVel[o + 2]

          if (!reducedMotion && dt > 0) {
            let tx = targetPos[o]
            let ty = targetPos[o + 1]
            let tz = targetPos[o + 2]
            const ei = simEdge[i]
            if (ei >= 0 && simKind[i] === 0) {
              const [ea, eb] = dodeca.edges[ei]
              const va = dodeca.vertices[ea]
              const vb = dodeca.vertices[eb]
              const slide = Math.sin(elapsed * 0.5 + simPhase[i]) * 0.024
              tx += (vb.x - va.x) * slide
              ty += (vb.y - va.y) * slide
              tz += (vb.z - va.z) * slide
            }

            let ax = (tx - px) * 11.5
            let ay = (ty - py) * 11.5
            let az = (tz - pz) * 11.5

            if (perturbActive && i >= vertexHubCount) {
              const dx = px - pointerLocal.x
              const dy = py - pointerLocal.y
              const dz = pz - pointerLocal.z
              const dSq = dx * dx + dy * dy + dz * dz
              if (dSq < pRadSq) {
                const d = Math.max(0.08, Math.sqrt(dSq))
                const prox = 1 - d / pRad
                const f = prox * prox * (22 + pointerPress * 14) * pointerInfluence * interactionGate
                ax += (dx / d) * f - (dy / d) * f * 0.42
                ay += (dy / d) * f + (dx / d) * f * 0.42
                az += (dz / d) * f * 0.6
                simDisrupt[i] = Math.min(1, simDisrupt[i] + dt * 5.0)
                perturbedAny = true
              }
            }

            const velDamp = Math.exp(-6.2 * dt)
            vx = (vx + ax * dt) * velDamp
            vy = (vy + ay * dt) * velDamp
            vz = (vz + az * dt) * velDamp
            px += vx * dt
            py += vy * dt
            pz += vz * dt
            simPos[o] = px
            simPos[o + 1] = py
            simPos[o + 2] = pz
            simVel[o] = vx
            simVel[o + 1] = vy
            simVel[o + 2] = vz
            simDisrupt[i] = Math.max(0, simDisrupt[i] - dt * 0.72)
          }
        }

        const vi = simVert[i]
        const en = Math.min(0.92, (vi >= 0 ? vertexEnergy[vi] * 0.55 : 0) + simDisrupt[i] * 0.65 + landFlash)
        const qBase = i * 12
        const eBase = i * 4
        let curSz = pBaseSize[i]
        let curAlpha = pBaseAlpha[i]
        const role = pRole[i]
        if (!reducedMotion) {
          if (role === 0) {
            const frostIn = smootherstep((elapsed - (pLandTime[i] - 0.22)) / 0.68)
            curAlpha = pBaseAlpha[i] * frostIn
            curSz = pBaseSize[i] * (0.65 + frostIn * 0.35)
          } else if (role === 2 && simKind[i] < 0.5) {
            const fallBoost = 1.0 - smoothstep(pLandTime[i] - 0.35, pLandTime[i] + 0.25, elapsed)
            curSz = pBaseSize[i] * (1.05 + fallBoost * 2.1)
            curAlpha = pBaseAlpha[i] * (1.0 + fallBoost * 0.25)
          }
        }
        for (let k = 0; k < 4; k += 1) {
          const qo = qBase + k * 3
          qCenter[qo] = px
          qCenter[qo + 1] = py
          qCenter[qo + 2] = pz
          qVel[qo] = vx
          qVel[qo + 1] = vy
          qVel[qo + 2] = vz
          qEnergy[eBase + k] = en
          qSize[eBase + k] = curSz
          qAlpha[eBase + k] = curAlpha
        }
      }
      if (perturbedAny) fieldPulse = Math.min(0.95, fieldPulse + dt * 1.4)

      qCenterAttr.needsUpdate = true
      qVelAttr.needsUpdate = true
      qSizeAttr.needsUpdate = true
      qAlphaAttr.needsUpdate = true
      qEnergyAttr.needsUpdate = true

      const revealProg = reducedMotion ? 1 : smootherstep((elapsed - 0.55) / 4.55)
      const revealY = 3.4 - revealProg * 7.0
      edgeRibbonMat.uniforms.uRevealY.value = revealY
      glassMat.uniforms.uRevealY.value = revealY
      edgeRibbonMat.uniforms.uGlobalOpacity.value =
        (reducedMotion ? 1 : smoothstep(0.45, 1.35, elapsed)) * 0.46 * scrollKeep
      glassMat.uniforms.uOpacity.value =
        (reducedMotion ? 1 : smoothstep(0.65, 1.85, elapsed)) * scrollKeep

      const routingStrength = (reducedMotion ? 1 : smootherstep((elapsed - 4.1) / 1.25)) * scrollKeep
      packetRibbonMat.uniforms.uGlobalOpacity.value = routingStrength
      packetRibbonMesh.visible = routingStrength > 0.02

      if (!reducedMotion && routingStrength > 0.02) {
        for (let p = 0; p < PACKET_COUNT; p += 1) {
          const pkt = packets[p]
          pkt.t += pkt.speed * dt
          if (pkt.t >= 1) {
            vertexEnergy[pkt.to] = Math.min(0.85, vertexEnergy[pkt.to] + 0.62)
            spawnRipple(pkt.to, pkt.color)
            const cands = dodeca.adj[pkt.to].filter((n) => n !== pkt.prev)
            const next = cands[Math.floor(Math.random() * cands.length)] ?? dodeca.adj[pkt.to][0]
            pkt.prev = pkt.from
            pkt.from = pkt.to
            pkt.to = next
            pkt.t = 0
          }
          const va = dodeca.vertices[pkt.from]
          const vb = dodeca.vertices[pkt.to]
          const dx = vb.x - va.x
          const dy = vb.y - va.y
          const dz = vb.z - va.z
          const vBase = p * pVertPerPkt
          const tailLen = 0.36
          for (let s = 0; s <= PACKET_SEGS; s += 1) {
            const frac = s / PACKET_SEGS
            const u = Math.max(0, pkt.t - (1 - frac) * tailLen)
            const px = va.x + dx * u
            const py = va.y + dy * u
            const pz = va.z + dz * u
            const nx = px + dx * 0.1
            const ny = py + dy * 0.1
            const nz = pz + dz * 0.1
            for (let sideIdx = 0; sideIdx < 2; sideIdx += 1) {
              const vi = (vBase + s * 2 + sideIdx) * 3
              pPos[vi] = px
              pPos[vi + 1] = py
              pPos[vi + 2] = pz
              pNext[vi] = nx
              pNext[vi + 1] = ny
              pNext[vi + 2] = nz
            }
          }
        }
        pPosAttr.needsUpdate = true
        pNextAttr.needsUpdate = true
      }

      let activeRipples = 0
      for (let r = ripples.length - 1; r >= 0; r -= 1) {
        const rip = ripples[r]
        rip.age += dt
        if (rip.age >= rip.maxAge) {
          ripples.splice(r, 1)
          continue
        }
        const v = dodeca.vertices[rip.vIdx]
        const { u, w } = vertexBases[rip.vIdx]
        const half = 0.5
        const b = activeRipples * 4
        const corners3D = [
          [v.x - u.x * half - w.x * half, v.y - u.y * half - w.y * half, v.z - u.z * half - w.z * half],
          [v.x + u.x * half - w.x * half, v.y + u.y * half - w.y * half, v.z + u.z * half - w.z * half],
          [v.x + u.x * half + w.x * half, v.y + u.y * half + w.y * half, v.z + u.z * half + w.z * half],
          [v.x - u.x * half + w.x * half, v.y - u.y * half + w.y * half, v.z - u.z * half + w.z * half],
        ]
        const ageNorm = rip.age / rip.maxAge
        for (let k = 0; k < 4; k += 1) {
          const vi = b + k
          rPos[vi * 3] = corners3D[k][0]
          rPos[vi * 3 + 1] = corners3D[k][1]
          rPos[vi * 3 + 2] = corners3D[k][2]
          rCol[vi * 3] = rip.color.r
          rCol[vi * 3 + 1] = rip.color.g
          rCol[vi * 3 + 2] = rip.color.b
          rAge[vi] = ageNorm
        }
        activeRipples += 1
      }
      rippleGeo.setDrawRange(0, activeRipples * 6)
      if (activeRipples > 0) {
        rPosAttr.needsUpdate = true
        rColAttr.needsUpdate = true
        rAgeAttr.needsUpdate = true
      }

      // PASS A: HDR Scene
      renderer.setRenderTarget(sceneRT)
      renderer.clear()
      renderer.render(backdropScene, orthoCamera)
      renderer.render(scene, camera)

      // PASS B1: Tight Specular Bloom
      renderer.setRenderTarget(bloomA)
      brightMat.uniforms.uTex.value = sceneRT.texture
      renderer.render(brightScene, orthoCamera)

      for (let iter = 0; iter < 2; iter += 1) {
        const spread = 1.0 + iter * 1.1
        renderer.setRenderTarget(bloomB)
        blurMat.uniforms.uTex.value = bloomA.texture
        blurMat.uniforms.uDir.value.set(spread / bloomA.width, 0)
        renderer.render(blurScene, orthoCamera)

        renderer.setRenderTarget(bloomA)
        blurMat.uniforms.uTex.value = bloomB.texture
        blurMat.uniforms.uDir.value.set(0, spread / bloomA.height)
        renderer.render(blurScene, orthoCamera)
      }

      // PASS B2: Wide Atmospheric Veiling Glare + Subtle Anamorphic Horizontal Stretch
      renderer.setRenderTarget(wideA)
      blurMat.uniforms.uTex.value = bloomA.texture
      blurMat.uniforms.uDir.value.set(2.2 / wideA.width, 0)
      renderer.render(blurScene, orthoCamera)

      for (let iter = 0; iter < 2; iter += 1) {
        const spread = 1.4 + iter * 1.35
        renderer.setRenderTarget(wideB)
        blurMat.uniforms.uTex.value = wideA.texture
        blurMat.uniforms.uDir.value.set((spread * 1.55) / wideA.width, 0)
        renderer.render(blurScene, orthoCamera)

        renderer.setRenderTarget(wideA)
        blurMat.uniforms.uTex.value = wideB.texture
        blurMat.uniforms.uDir.value.set(0, spread / wideA.height)
        renderer.render(blurScene, orthoCamera)
      }

      // PASS C: Dual-Radius Bloom + Chromatic Micro-Dispersion + ACES Filmic Composite
      renderer.setRenderTarget(null)
      compositeMat.uniforms.uScene.value = sceneRT.texture
      compositeMat.uniforms.uBloomTight.value = bloomA.texture
      compositeMat.uniforms.uBloomWide.value = wideA.texture
      renderer.render(compositeScene, orthoCamera)

      if (!readyRef.current) {
        readyRef.current = true
        setReady(true)
      }
    }

    const resize = () => {
      const width = Math.max(canvas.clientWidth, 1)
      const height = Math.max(canvas.clientHeight, 1)
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      const drawW = Math.round(width * pixelRatio)
      const drawH = Math.round(height * pixelRatio)

      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(pixelRatio)
      renderer.setSize(width, height, false)

      sceneRT.setSize(drawW, drawH)
      bloomA.setSize(Math.max(2, Math.floor(drawW * 0.5)), Math.max(2, Math.floor(drawH * 0.5)))
      bloomB.setSize(Math.max(2, Math.floor(drawW * 0.5)), Math.max(2, Math.floor(drawH * 0.5)))
      wideA.setSize(Math.max(2, Math.floor(drawW * 0.22)), Math.max(2, Math.floor(drawH * 0.22)))
      wideB.setSize(Math.max(2, Math.floor(drawW * 0.22)), Math.max(2, Math.floor(drawH * 0.22)))

      backdropMat.uniforms.uResolution.value.set(drawW, drawH)
      edgeRibbonMat.uniforms.uResolution.value.set(drawW, drawH)
      packetRibbonMat.uniforms.uResolution.value.set(drawW, drawH)
      sparkMat.uniforms.uResolution.value.set(drawW, drawH)

      viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * 11.4
      viewWidth = viewHeight * camera.aspect
      sceneScale = width < 640 ? Math.min(0.72, viewWidth / 7.4) : width < 1024 ? 0.88 : 1.0
      group.scale.setScalar(sceneScale)

      if (reducedMotion) renderFrame(performance.now())
    }

    const tick = (time: number) => {
      animationFrame = 0
      if (!visible || document.hidden || reducedMotion) return
      renderFrame(time)
      animationFrame = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (animationFrame || !visible || document.hidden || reducedMotion) return
      previousTime = performance.now()
      animationFrame = window.requestAnimationFrame(tick)
    }

    const stopLoop = () => {
      if (!animationFrame) return
      window.cancelAnimationFrame(animationFrame)
      animationFrame = 0
    }

    const replay = () => {
      animationStart = performance.now()
      previousTime = animationStart
      targetRotation.x = 0
      targetRotation.y = 0
      dragging = false
      pointerInfluenceTarget = 0
      pointerPressTarget = 0
      interactiveUnlocked = reducedMotion
      physicsSeeded = reducedMotion
      fieldPulse = 0
      surface.dataset.interactive = reducedMotion ? 'true' : 'false'
      delete surface.dataset.dragging
      vertexEnergy.fill(0)
      simDisrupt.fill(0)
      ripples.length = 0
      rippleGeo.setDrawRange(0, 0)
      if (reducedMotion) renderFrame(animationStart)
      else startLoop()
    }

    replayRef.current = replay

    const updatePointerTarget = (event: PointerEvent) => {
      if (!interactiveUnlocked) return
      const bounds = canvas.getBoundingClientRect()
      const normalizedX = ((event.clientX - bounds.left) / Math.max(bounds.width, 1)) * 2 - 1
      const normalizedY = -(((event.clientY - bounds.top) / Math.max(bounds.height, 1)) * 2 - 1)
      pointerTarget.set(
        (normalizedX * viewWidth) / (2 * sceneScale),
        (normalizedY * viewHeight) / (2 * sceneScale)
      )
      pointerInfluenceTarget = 1
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!interactiveUnlocked) return
      updatePointerTarget(event)
      dragging = true
      pointerPressTarget = 1
      lastPointerX = event.clientX
      lastPointerY = event.clientY
      surface.setPointerCapture(event.pointerId)
      surface.dataset.dragging = 'true'
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!interactiveUnlocked) return
      updatePointerTarget(event)
      if (!dragging) return
      const deltaX = event.clientX - lastPointerX
      const deltaY = event.clientY - lastPointerY
      lastPointerX = event.clientX
      lastPointerY = event.clientY
      targetRotation.y += deltaX * 0.0055
      targetRotation.x = THREE.MathUtils.clamp(targetRotation.x + deltaY * 0.0045, -1.1, 1.1)
      if (reducedMotion) renderFrame(performance.now())
    }

    const endPointerDrag = (event: PointerEvent) => {
      if (!dragging) return
      dragging = false
      pointerPressTarget = 0
      const bounds = canvas.getBoundingClientRect()
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      ) {
        pointerInfluenceTarget = 0
      }
      if (surface.hasPointerCapture(event.pointerId)) surface.releasePointerCapture(event.pointerId)
      delete surface.dataset.dragging
    }

    const onPointerLeave = () => {
      if (dragging) return
      pointerInfluenceTarget = 0
      pointerPressTarget = 0
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (!interactiveUnlocked) return
      const step = 0.16
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
      event.preventDefault()
      if (event.key === 'ArrowLeft') targetRotation.y -= step
      if (event.key === 'ArrowRight') targetRotation.y += step
      if (event.key === 'ArrowUp') targetRotation.x -= step
      if (event.key === 'ArrowDown') targetRotation.x += step
      targetRotation.x = THREE.MathUtils.clamp(targetRotation.x, -1.1, 1.1)
      if (reducedMotion) renderFrame(performance.now())
    }

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop()
      else startLoop()
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) startLoop()
        else stopLoop()
      },
      { threshold: 0.02 }
    )

    const resizeObserver = new ResizeObserver(resize)
    observer.observe(canvas)
    resizeObserver.observe(canvas)
    surface.addEventListener('pointerdown', onPointerDown)
    surface.addEventListener('pointermove', onPointerMove)
    surface.addEventListener('pointerup', endPointerDrag)
    surface.addEventListener('pointercancel', endPointerDrag)
    surface.addEventListener('pointerleave', onPointerLeave)
    surface.addEventListener('keydown', onKeyDown)
    document.addEventListener('visibilitychange', onVisibilityChange)

    resize()
    renderFrame(animationStart)
    startLoop()

    return () => {
      stopLoop()
      observer.disconnect()
      resizeObserver.disconnect()
      surface.removeEventListener('pointerdown', onPointerDown)
      surface.removeEventListener('pointermove', onPointerMove)
      surface.removeEventListener('pointerup', endPointerDrag)
      surface.removeEventListener('pointercancel', endPointerDrag)
      surface.removeEventListener('pointerleave', onPointerLeave)
      surface.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      sceneRT.dispose()
      bloomA.dispose()
      bloomB.dispose()
      wideA.dispose()
      wideB.dispose()
      fullQuadGeo.dispose()
      backdropMat.dispose()
      brightMat.dispose()
      blurMat.dispose()
      compositeMat.dispose()
      glassGeo.dispose()
      glassMat.dispose()
      edgeRibbonGeo.dispose()
      edgeRibbonMat.dispose()
      packetRibbonGeo.dispose()
      packetRibbonMat.dispose()
      sparkGeo.dispose()
      sparkMat.dispose()
      rippleGeo.dispose()
      rippleMat.dispose()
      renderer.dispose()
      hero?.style.removeProperty('--hero-scroll')
      hero?.style.removeProperty('--hero-interface-opacity')
      hero?.style.removeProperty('--hero-interface-y')
      replayRef.current = () => undefined
    }
  }, [])

  const interactionLabel =
    language === 'zh'
      ? '待正十二面体成型后，移动鼠标扰动星光智能体集群并观察自愈，或拖动与使用方向键旋转'
      : 'Once the dodecahedron forms, move the pointer to perturb the starlight swarm and watch it self-heal, or drag and use arrow keys to orbit'
  const replayLabel = language === 'zh' ? '重播正十二面体成型动画' : 'Replay dodecahedron formation animation'

  return (
    <div
      className={`${styles.scene} ${ready ? styles.ready : ''}`}
      data-fallback={fallback ? 'true' : 'false'}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={styles.canvas}
        data-evan-payne-starfield="true"
      />
      <div className={styles.fallback} aria-hidden="true">
        EP
      </div>
      <button ref={surfaceRef} className={styles.dragSurface} type="button" aria-label={interactionLabel} />
      <button
        className={styles.replay}
        type="button"
        aria-label={replayLabel}
        title={replayLabel}
        onClick={() => replayRef.current()}
      >
        <RotateCcw aria-hidden="true" size={18} strokeWidth={1.7} />
      </button>
    </div>
  )
}
