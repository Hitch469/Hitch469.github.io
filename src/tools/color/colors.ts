export const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
export const hex = (values: number[]) =>
  '#' +
  values
    .map((n) =>
      Math.max(0, Math.min(255, Math.round(n)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase()
export function hsl(color: string) {
  const [r, g, b] = rgb(color).map((x) => x / 255)
  const hi = Math.max(r, g, b),
    lo = Math.min(r, g, b),
    d = hi - lo,
    l = (hi + lo) / 2
  const h = !d
    ? 0
    : hi === r
      ? (g - b) / d
      : hi === g
        ? 2 + (b - r) / d
        : 4 + (r - g) / d
  return [
    (h * 60 + 360) % 360,
    d ? (100 * d) / (1 - Math.abs(2 * l - 1)) : 0,
    l * 100,
  ]
}
export function fromHsl(h: number, s: number, l: number) {
  l /= 100
  const a = (s / 100) * Math.min(l, 1 - l)
  return hex(
    [0, 8, 4].map((n) => {
      const k = (n + h / 30) % 12
      return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
    }),
  )
}
export function cmyk(color: string) {
  const v = rgb(color),
    max = Math.max(...v)
  return [
    ...v.map((x) => (max ? 100 * (1 - x / max) : 0)),
    100 * (1 - max / 255),
  ]
}
export function contrast(a: string, b: string) {
  function light(c: string) {
    const [r, g, blue] = rgb(c)
      .map((n) => n / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * blue + 0.05
  }
  const ratio = light(a) / light(b)
  return Math.max(ratio, 1 / ratio)
}
export const ink = (c: string) =>
  contrast(c, '#FFFFFF') > contrast(c, '#000000') ? '#FFFFFF' : '#000000'
export function extract(canvas: HTMLCanvasElement) {
  const pixels = canvas
    .getContext('2d')!
    .getImageData(0, 0, canvas.width, canvas.height).data
  const bins = new Map<number, number[]>()
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2]
    const key = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5)
    const bin = bins.get(key) ?? [0, 0, 0, 0]
    bin[0] += r
    bin[1] += g
    bin[2] += b
    bin[3]++
    bins.set(key, bin)
  }
  const result: string[] = []
  for (const bin of [...bins.values()].sort((a, b) => b[3] - a[3])) {
    const mean = bin.slice(0, 3).map((n) => n / bin[3])
    if (
      result.every((c) => Math.hypot(...rgb(c).map((v, i) => v - mean[i])) > 45)
    )
      result.push(hex(mean))
    if (result.length === 6) break
  }
  return result
}
