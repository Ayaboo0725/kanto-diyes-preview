import * as THREE from 'three'

/** Procedural canvas textures, so the hero ships with zero texture downloads. */

export function rng(seed = 1) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function make(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return { c, ctx: c.getContext('2d')! }
}

function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}

/** Calamansi peel: mottled green to yellow with oil-gland pores (+ bump map). */
export function calamansiPeel() {
  const r = rng(7)
  const { c, ctx } = make(512, 256)
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, '#3d7a21')
  g.addColorStop(0.55, '#5f952a')
  g.addColorStop(1, '#a9bb3b')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 512, 256)
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = `rgba(${r() > 0.5 ? '190,200,70' : '40,90,25'},${0.05 + r() * 0.08})`
    ctx.beginPath()
    ctx.ellipse(r() * 512, r() * 256, 4 + r() * 22, 3 + r() * 14, r() * 3, 0, Math.PI * 2)
    ctx.fill()
  }
  const { c: b, ctx: bctx } = make(512, 256)
  bctx.fillStyle = '#808080'
  bctx.fillRect(0, 0, 512, 256)
  for (let i = 0; i < 5200; i++) {
    const x = r() * 512
    const y = r() * 256
    const s = 0.6 + r() * 1.3
    ctx.fillStyle = `rgba(20,45,10,${0.18 + r() * 0.2})`
    ctx.beginPath()
    ctx.arc(x, y, s, 0, Math.PI * 2)
    ctx.fill()
    bctx.fillStyle = `rgba(0,0,0,${0.35 + r() * 0.4})`
    bctx.beginPath()
    bctx.arc(x, y, s, 0, Math.PI * 2)
    bctx.fill()
  }
  return { map: tex(c), bump: tex(b, false) }
}

/** Calamansi cut face: pith ring, juicy orange segments, membranes, seeds. */
export function calamansiFlesh() {
  const r = rng(11)
  const S = 512
  const { c, ctx } = make(S, S)
  const cx = S / 2
  const R = S / 2 - 2
  ctx.fillStyle = '#4f8526'
  ctx.beginPath()
  ctx.arc(cx, cx, R, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f3ead0'
  ctx.beginPath()
  ctx.arc(cx, cx, R * 0.95, 0, Math.PI * 2)
  ctx.fill()
  const n = 9
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 + 0.035
    const a1 = ((i + 1) / n) * Math.PI * 2 - 0.035
    const grad = ctx.createRadialGradient(cx, cx, R * 0.05, cx, cx, R * 0.86)
    grad.addColorStop(0, '#ffcf5a')
    grad.addColorStop(0.45, '#ffa51f')
    grad.addColorStop(1, '#ff9410')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos((a0 + a1) / 2) * R * 0.08, cx + Math.sin((a0 + a1) / 2) * R * 0.08)
    ctx.arc(cx, cx, R * 0.85, a0, a1)
    ctx.closePath()
    ctx.fill()
    // juice vesicles
    for (let k = 0; k < 70; k++) {
      const a = a0 + r() * (a1 - a0)
      const d = R * (0.14 + r() * 0.68)
      ctx.save()
      ctx.translate(cx + Math.cos(a) * d, cx + Math.sin(a) * d)
      ctx.rotate(a)
      ctx.fillStyle = `rgba(255,${225 + r() * 30},${140 + r() * 60},${0.18 + r() * 0.25})`
      ctx.beginPath()
      ctx.ellipse(0, 0, 6 + r() * 10, 1.5 + r() * 2.5, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }
  ctx.fillStyle = '#f7efd8'
  ctx.beginPath()
  ctx.arc(cx, cx, R * 0.075, 0, Math.PI * 2)
  ctx.fill()
  for (let s = 0; s < 3; s++) {
    const a = r() * Math.PI * 2
    ctx.save()
    ctx.translate(cx + Math.cos(a) * R * 0.2, cx + Math.sin(a) * R * 0.2)
    ctx.rotate(a)
    ctx.fillStyle = '#efe2bd'
    ctx.beginPath()
    ctx.ellipse(0, 0, R * 0.07, R * 0.035, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  return tex(c)
}

export function garlicSkin() {
  const r = rng(3)
  const { c, ctx } = make(256, 256)
  const g = ctx.createLinearGradient(0, 256, 0, 0)
  g.addColorStop(0, '#d9c3b6')
  g.addColorStop(0.35, '#efe4cf')
  g.addColorStop(1, '#f6efdf')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 90; i++) {
    const x = r() * 256
    ctx.strokeStyle = r() > 0.75 ? `rgba(150,95,125,${0.08 + r() * 0.12})` : `rgba(170,150,115,${0.1 + r() * 0.15})`
    ctx.lineWidth = 0.6 + r() * 1.6
    ctx.beginPath()
    ctx.moveTo(x, 256)
    ctx.bezierCurveTo(x + r() * 10 - 5, 170, x + r() * 10 - 5, 90, x + r() * 6 - 3, 0)
    ctx.stroke()
  }
  return tex(c)
}

export function lemongrass() {
  const r = rng(5)
  const { c, ctx } = make(256, 512)
  const g = ctx.createLinearGradient(0, 512, 0, 0)
  g.addColorStop(0, '#e6e2b8')
  g.addColorStop(0.3, '#b9c870')
  g.addColorStop(1, '#5f8f2e')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 512)
  for (let i = 0; i < 220; i++) {
    const x = r() * 256
    ctx.strokeStyle = `rgba(${r() > 0.5 ? '120,140,60' : '250,245,215'},${0.12 + r() * 0.2})`
    ctx.lineWidth = 0.5 + r() * 1.4
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + r() * 4 - 2, 512)
    ctx.stroke()
  }
  for (let i = 0; i < 5; i++) {
    const y = 60 + r() * 400
    ctx.fillStyle = 'rgba(140,120,70,0.18)'
    ctx.fillRect(0, y, 256, 2 + r() * 3)
  }
  const { c: cap, ctx: cctx } = make(256, 256)
  for (let i = 12; i > 0; i--) {
    cctx.fillStyle = i === 12 ? '#9db457' : i % 2 ? '#f1ecd0' : '#dcdcaa'
    cctx.beginPath()
    cctx.arc(128, 128, (i / 12) * 127, 0, Math.PI * 2)
    cctx.fill()
  }
  return { side: tex(c), cap: tex(cap) }
}

/** Banana leaf with midrib, lateral veins, browned edges and a few tears (alpha). */
export function bananaLeaf() {
  const r = rng(21)
  const W = 512
  const H = 1536
  const { c, ctx } = make(W, H)
  const mid = W / 2
  const half = (v: number) => (W / 2 - 14) * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, v))), 0.55)
  ctx.beginPath()
  for (let y = 0; y <= H; y += 8) ctx.lineTo(mid - half(y / H) - (r() * 3), y)
  for (let y = H; y >= 0; y -= 8) ctx.lineTo(mid + half(y / H) + (r() * 3), y)
  ctx.closePath()
  const g = ctx.createLinearGradient(0, 0, W, 0)
  g.addColorStop(0, '#2c5f28')
  g.addColorStop(0.45, '#3f8436')
  g.addColorStop(0.55, '#3f8436')
  g.addColorStop(1, '#2a5a26')
  ctx.fillStyle = g
  ctx.fill()
  ctx.save()
  ctx.clip()
  for (let y = 0; y < H; y += 4) {
    ctx.strokeStyle = `rgba(185,220,130,${0.1 + r() * 0.14})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(mid, y)
    ctx.quadraticCurveTo(mid - 120, y - 30, 0, y - 70)
    ctx.moveTo(mid, y)
    ctx.quadraticCurveTo(mid + 120, y - 30, W, y - 70)
    ctx.stroke()
  }
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(${r() > 0.5 ? '20,50,15' : '120,170,70'},${0.05 + r() * 0.06})`
    ctx.beginPath()
    ctx.ellipse(r() * W, r() * H, 10 + r() * 40, 30 + r() * 90, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
  const mg = ctx.createLinearGradient(mid - 10, 0, mid + 10, 0)
  mg.addColorStop(0, '#8fa64e')
  mg.addColorStop(0.5, '#d0d48a')
  mg.addColorStop(1, '#8fa64e')
  ctx.fillStyle = mg
  ctx.fillRect(mid - 9, 0, 18, H)
  ctx.strokeStyle = 'rgba(120,96,40,0.65)'
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 7; i++) {
    const y = 200 + r() * (H - 400)
    const side = r() > 0.5 ? 1 : -1
    ctx.lineWidth = 2 + r() * 2
    ctx.beginPath()
    ctx.moveTo(mid + side * (W / 2), y - 70)
    ctx.quadraticCurveTo(mid + side * 120, y - 30, mid + side * (30 + r() * 60), y - 6)
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'source-over'
  return tex(c)
}

export function smokePuff() {
  const r = rng(9)
  const { c, ctx } = make(256, 256)
  for (let i = 0; i < 26; i++) {
    const x = 128 + (r() - 0.5) * 110
    const y = 128 + (r() - 0.5) * 110
    const rad = 30 + r() * 60
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, `rgba(255,255,255,${0.1 + r() * 0.12})`)
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
  }
  ctx.globalCompositeOperation = 'destination-in'
  const m = ctx.createRadialGradient(128, 128, 20, 128, 128, 126)
  m.addColorStop(0, 'rgba(0,0,0,1)')
  m.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = m
  ctx.fillRect(0, 0, 256, 256)
  return tex(c)
}

export function radialGlow(inner = 'rgba(255,110,40,1)') {
  const { c, ctx } = make(256, 256)
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, inner)
  g.addColorStop(0.4, 'rgba(200,60,15,0.35)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return tex(c)
}
