import * as THREE from 'three'
import { potholes } from './routes'

// Paint in road coordinates so the wheel ruts, stones and broken edges
// follow the bends. This texture is shared by both gravel sections.
export function gravelTexture() {
  const sheet = document.createElement('canvas')
  sheet.width = 1536
  sheet.height = 192
  const ctx = sheet.getContext('2d')!
  const { width: w, height: h } = sheet
  let seed = 8472
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  function patch(x: number, y: number, rx: number, ry: number, color: string) {
    ctx.beginPath()
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6
      const radius = 0.77 + rand() * 0.35
      ctx.lineTo(x + Math.cos(a) * radius * rx, y + Math.sin(a) * radius * ry)
    }
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  }
  ctx.fillStyle = '#c17c46'
  ctx.fillRect(0, 0, w, h)
  for (let n = 0; n < 160; n++) {
    patch(rand() * w, rand() * h, 18 + rand() * 49, rand() * 24, n % 2 ? '#aa60394a' : '#faa95550')
  }
  for (const side of [-1, 1]) {
    // Two lighter tracks pressed into the dirt by wheels.
    ctx.beginPath()
    for (let x = 0; x <= w; x += 6) {
      const y = h / 2 + side * (38 + rand() * 5) + Math.sin(x / 70) * 6
      ctx.lineTo(x, y)
    }
    ctx.lineWidth = 35
    ctx.strokeStyle = '#f8c884ab'
    ctx.stroke()
    ctx.lineWidth = 22
    ctx.strokeStyle = '#fbd2996e'
    ctx.stroke()
  }
  for (let n = 0; n < 680; n++) {
    const x = rand() * w,
      y = rand() * h
    const size = 2 + rand() * 6
    patch(x, y, size, size * 0.63, n % 2 ? '#8f502c80' : '#ffe7b990')
  }
  for (const hole of potholes) {
    const x = w * hole.at,
      y = h / 2 + hole.side * 23
    const r = 46 + rand() * 11
    patch(x, y, r + 13, r, '#f4b775')
    patch(x, y, r + 6, r * 0.91, '#8f4826')
    patch(x, y + 2, r, r * 0.77, '#4a2d25')
    patch(x - 4, y - 7, r * 0.85, r * 0.52, '#74402c')
    for (const direction of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(x + direction * r * 0.7, y)
      ctx.lineTo(x + direction * r * 1.44, y + 10)
      ctx.lineTo(x + direction * r * 1.57, y - 7)
      ctx.lineTo(x + direction * r * 2, y + 5)
      ctx.strokeStyle = '#753e28'
      ctx.lineWidth = 6
      ctx.stroke()
    }
  }
  const texture = new THREE.CanvasTexture(sheet)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
