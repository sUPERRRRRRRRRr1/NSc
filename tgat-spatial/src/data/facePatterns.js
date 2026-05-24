// 8 face pattern types for cube faces (colour mode)
export const PATTERN_TYPES = [
  'solid',
  'stripes_h',
  'stripes_v',
  'dots',
  'triangle',
  'cross',
  'checker',
  'circle',
]

// Color palette with good contrast pairs [bg, fg]
export const COLOR_PAIRS = [
  ['#ffffff', '#1a1a2e'],
  ['#e63946', '#ffffff'],
  ['#2196f3', '#ffffff'],
  ['#4caf50', '#ffffff'],
  ['#ff9800', '#1a1a2e'],
  ['#9c27b0', '#ffffff'],
  ['#00bcd4', '#1a1a2e'],
  ['#f5f5f5', '#e63946'],
  ['#1a237e', '#ffd700'],
  ['#004d40', '#a5d6a7'],
]

// TGAT-exam-style monochrome pattern types. Pure black-on-white, no colour.
// Mirrors the shapes seen in actual exam papers.
export const TGAT_PATTERN_TYPES = [
  'tgat_solid',
  'tgat_corner_tri',
  'tgat_diagonal',
  'tgat_bar',
  'tgat_stripes',
  'tgat_plus',
  'tgat_heart',
  'tgat_inner_square',
]

// Pattern sets selectable via the patternMode toggle. The generator reads
// types + colorPairs from the active set.
export const PATTERN_SETS = {
  color: {
    types: PATTERN_TYPES,
    colorPairs: COLOR_PAIRS,
  },
  tgat: {
    types: TGAT_PATTERN_TYPES,
    colorPairs: [['#ffffff', '#000000']],  // single white-bg / black-fg pair
  },
}

// Draw a pattern onto a 2D canvas context (128x128)
export function drawPattern(ctx, type, bg, fg, rotationDeg = 0) {
  const size = 128
  ctx.clearRect(0, 0, size, size)

  // Apply rotation around center
  if (rotationDeg !== 0) {
    ctx.save()
    ctx.translate(size / 2, size / 2)
    ctx.rotate((rotationDeg * Math.PI) / 180)
    ctx.translate(-size / 2, -size / 2)
  }

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = fg

  switch (type) {
    case 'solid':
      ctx.fillStyle = fg
      ctx.fillRect(0, 0, size, size)
      break

    case 'stripes_h':
      for (let y = 0; y < size; y += 22) {
        ctx.fillRect(0, y, size, 11)
      }
      break

    case 'stripes_v':
      for (let x = 0; x < size; x += 22) {
        ctx.fillRect(x, 0, 11, size)
      }
      break

    case 'dots':
      for (let x = 16; x < size; x += 32) {
        for (let y = 16; y < size; y += 32) {
          ctx.beginPath()
          ctx.arc(x, y, 8, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      break

    case 'triangle':
      ctx.beginPath()
      ctx.moveTo(size / 2, 10)
      ctx.lineTo(size - 10, size - 10)
      ctx.lineTo(10, size - 10)
      ctx.closePath()
      ctx.fill()
      break

    case 'cross':
      ctx.fillRect(size / 2 - 14, 8, 28, size - 16)
      ctx.fillRect(8, size / 2 - 14, size - 16, 28)
      break

    case 'checker': {
      const cs = 32
      for (let r = 0; r < size / cs; r++) {
        for (let c = 0; c < size / cs; c++) {
          if ((r + c) % 2 === 0) ctx.fillRect(c * cs, r * cs, cs, cs)
        }
      }
      break
    }

    case 'circle':
      ctx.beginPath()
      ctx.arc(size / 2, size / 2, 46, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = bg
      ctx.beginPath()
      ctx.arc(size / 2, size / 2, 26, 0, Math.PI * 2)
      ctx.fill()
      break

    // ── TGAT B&W patterns ────────────────────────────────────────────────
    case 'tgat_solid':
      ctx.fillRect(0, 0, size, size)
      break

    case 'tgat_corner_tri':
      // Right triangle filling the top-left corner. Rotation rotates the
      // corner (so 90°/180°/270° give the other three corners).
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(size, 0)
      ctx.lineTo(0, size)
      ctx.closePath()
      ctx.fill()
      break

    case 'tgat_diagonal':
      // 45° split: bottom-left triangle filled (the "shaded half" look).
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(size, size)
      ctx.lineTo(0, size)
      ctx.closePath()
      ctx.fill()
      break

    case 'tgat_bar':
      // Single thick horizontal black bar across the middle.
      ctx.fillRect(0, size / 2 - 14, size, 28)
      break

    case 'tgat_stripes':
      // Three thin horizontal stripes near the centre.
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(20, size / 2 - 22 + i * 18, size - 40, 8)
      }
      break

    case 'tgat_plus':
      // Bold black plus / cross symbol.
      ctx.fillRect(size / 2 - 16, 18, 32, size - 36)
      ctx.fillRect(18, size / 2 - 16, size - 36, 32)
      break

    case 'tgat_heart': {
      // Filled black heart, centred.
      const cx = size / 2
      const cy = size / 2 + 4
      const w = 56
      ctx.beginPath()
      ctx.moveTo(cx, cy + w * 0.6)
      ctx.bezierCurveTo(cx + w, cy + w * 0.1, cx + w, cy - w * 0.5, cx, cy - w * 0.05)
      ctx.bezierCurveTo(cx - w, cy - w * 0.5, cx - w, cy + w * 0.1, cx, cy + w * 0.6)
      ctx.closePath()
      ctx.fill()
      break
    }

    case 'tgat_inner_square':
      // Black-outlined square centred on the face — like a frame inside the cell.
      ctx.lineWidth = 10
      ctx.strokeStyle = fg
      ctx.strokeRect(28, 28, size - 56, size - 56)
      break

    default:
      break
  }

  if (rotationDeg !== 0) {
    ctx.restore()
  }
}

// Module-level cache for CanvasTexture reuse
const textureCache = new Map()

export function getPatternKey(type, bg, fg, rotation = 0) {
  return `${type}|${bg}|${fg}|${rotation}`
}

export function getCachedCanvas(type, bg, fg, rotation = 0) {
  const key = getPatternKey(type, bg, fg, rotation)
  if (textureCache.has(key)) return textureCache.get(key)

  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  drawPattern(ctx, type, bg, fg, rotation)
  textureCache.set(key, canvas)
  return canvas
}
