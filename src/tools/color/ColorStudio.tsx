import { useState, useRef } from 'react'
import {
  Copy,
  Pipette,
  Shuffle,
  Palette,
  Blend,
  Contrast,
  ImagePlus,
  Check,
} from 'lucide-react'
import { rgb, hex, hsl, fromHsl, cmyk, contrast, ink, extract } from './colors'
import './color.css'

const tabs = [
  ['Palette', Palette],
  ['Gradient', Blend],
  ['Contrast', Contrast],
  ['Image', ImagePlus],
] as const
const formats = ['HEX', 'RGB', 'HSL', 'CMYK']
const dropper = (
  window as Window & {
    EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> }
  }
).EyeDropper
function parse(text: string, format: number) {
  if (!format) {
    const value = text.trim().replace(/^#/, '')
    if (/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value))
      return (
        '#' +
        (value.length === 3
          ? value
              .split('')
              .map((c) => c + c)
              .join('')
          : value
        ).toUpperCase()
      )
    return
  }
  const clean = text
    .trim()
    .toUpperCase()
    .replace(new RegExp('^' + formats[format] + '\\((.*)\\)$'), '$1')
  const parts = clean.split(/\s*,\s*|\s+/)
  const limits = [[0], [255, 255, 255], [360, 100, 100], [100, 100, 100, 100]][
    format
  ]
  if (
    parts.length !== limits.length ||
    parts.some(
      (v, i) =>
        !/^\d+(?:\.\d+)?%?$/.test(v) ||
        (v.endsWith('%') && (format === 1 || (format === 2 && i === 0))),
    )
  )
    return
  const n = parts.map((v) => parseFloat(v))
  if (n.some((x, i) => x > limits[i])) return
  if (format === 1) return hex(n)
  if (format === 2) return fromHsl(n[0], n[1], n[2])
  return hex(n.slice(0, 3).map((v) => 255 * (1 - v / 100) * (1 - n[3] / 100)))
}

export default function ColorStudio() {
  const [color, setColor] = useState('#537B69')
  const [tab, setTab] = useState(0)
  const [mode, setMode] = useState('Analogous')
  const [end, setEnd] = useState('#F2C994')
  const [bg, setBg] = useState('#FFFFFF')
  const [angle, setAngle] = useState(115)
  const [edit, setEdit] = useState({ id: -1, value: '' })
  const [message, setMessage] = useState('')
  const timer = useRef(0)
  const [photo, setPhoto] = useState('')
  const [swatches, setSwatches] = useState<string[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [h, s, l] = hsl(color)
  const channels = rgb(color)
  const values = [
    color,
    'rgb(' + channels.join(', ') + ')',
    'hsl(' +
      (Math.round(h) % 360) +
      ', ' +
      Math.round(s) +
      '%, ' +
      Math.round(l) +
      '%)',
    'cmyk(' +
      cmyk(color)
        .map((x) => Math.round(x) + '%')
        .join(', ') +
      ')',
  ]
  const offsets =
    mode === 'Analogous'
      ? [-60, -30, 0, 30, 60]
      : mode === 'Triadic'
        ? [-120, -120, 0, 120, 120]
        : [180, 180, 0, 0, 0]
  const palette = offsets.map((offset, i) =>
    i === 2
      ? color
      : fromHsl(
          (h + offset + 360) % 360,
          Math.max(25, s),
          Math.max(20, Math.min(80, l)) +
            (mode === 'Analogous'
              ? [10, 5, 0, -5, -10]
              : [18, -16, 0, 18, -16])[i],
        ),
  )
  const shades = Array.from({ length: 11 }, (_, i) =>
    i === 5
      ? color
      : hex(
          channels.map((x) =>
            i < 5 ? x + ((255 - x) * (5 - i)) / 5.5 : (x * (10.5 - i)) / 5.5,
          ),
        ),
  )
  const gradient =
    'linear-gradient(' + angle + 'deg, ' + color + ', ' + end + ')'
  const ratio = contrast(color, bg)
  function notify(value: string) {
    setMessage(value)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(''), 2200)
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      notify('Copied to clipboard')
    } catch {
      window.prompt('Copy this value', value)
    }
  }
  function apply(i: number) {
    if (edit.id !== i) return
    const next = parse(edit.value, i)
    if (next) setColor(next)
    else notify('Invalid ' + formats[i] + ' value')
    setEdit({ id: -1, value: '' })
  }
  async function load(file: File) {
    setBusy(true)
    setError('')
    setPhoto('')
    setSwatches([])
    try {
      if (file.size > 25 * 1024 * 1024) throw Error()
      const img = await createImageBitmap(file)
      const canvas = document.createElement('canvas')
      const scale = Math.min(1, 640 / Math.max(img.width, img.height))
      canvas.width = Math.max(1, Math.round(img.width * scale))
      canvas.height = Math.max(1, Math.round(img.height * scale))
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      img.close()
      const list = extract(canvas)
      setPhoto(canvas.toDataURL())
      setSwatches(list)
      if (!list.length) setError('No opaque colors found.')
    } catch {
      setError('Choose a valid PNG, JPEG or WebP under 25 MB.')
    } finally {
      setBusy(false)
    }
  }
  function strip(list: string[], compact = false) {
    return (
      <div className={'cs-strip' + (compact ? ' compact' : '')}>
        {list.map((c, i) => (
          <button
            key={i}
            style={{ background: c, color: ink(c) }}
            title={'Use ' + c}
            aria-label={'Use ' + c}
            onClick={() => setColor(c)}
          >
            {!compact && c}
            {compact && c === color && <Check size={15} />}
          </button>
        ))}
      </div>
    )
  }
  return (
    <div className="cs">
      <div className="cs-line">
        <h1>Color Studio</h1>
        <button
          onClick={() =>
            setColor(hex([1, 2, 3].map(() => Math.random() * 255)))
          }
        >
          <Shuffle /> Random
        </button>
      </div>
      <div className="cs-panel cs-top">
        <div
          className="cs-sample"
          style={{ background: color, color: ink(color) }}
        >
          <label>
            Pick a color
            <input
              aria-label="Pick a color"
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value.toUpperCase())}
            />
          </label>
          <button aria-label="Copy selected HEX" onClick={() => copy(color)}>
            {color} <Copy />
          </button>
        </div>
        <div>
          <div className="cs-line">
            <h2>Color values</h2>
            {dropper && window.isSecureContext && (
              <button
                onClick={async () => {
                  try {
                    setColor((await new dropper().open()).sRGBHex.toUpperCase())
                  } catch {
                    notify('Screen picker closed')
                  }
                }}
              >
                <Pipette /> Screen picker
              </button>
            )}
          </div>
          {values.map((v, i) => (
            <div className="cs-field" key={i}>
              <label htmlFor={'cs' + i}>{formats[i]}</label>
              <input
                id={'cs' + i}
                value={edit.id === i ? edit.value : v}
                onChange={(e) => setEdit({ id: i, value: e.target.value })}
                onBlur={() => apply(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                  if (e.key === 'Escape') setEdit({ id: -1, value: '' })
                }}
              />
              <button
                aria-label={'Copy ' + formats[i]}
                onClick={() => copy(values[i])}
              >
                <Copy />
              </button>
            </div>
          ))}
          <small>Edit a value and press Enter. CMYK is approximate.</small>
        </div>
      </div>
      <div className="cs-tabs">
        {tabs.map(([name, Icon], i) => (
          <button key={name} aria-pressed={tab === i} onClick={() => setTab(i)}>
            <Icon />
            {name}
          </button>
        ))}
      </div>
      <div className="cs-panel">
        {tab === 0 && (
          <>
            <div className="cs-line">
              <h2>Color harmony</h2>
              <select
                aria-label="Color harmony"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                {['Analogous', 'Complementary', 'Triadic'].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <button onClick={() => copy(palette.join(', '))}>
                <Copy /> Copy palette
              </button>
            </div>
            {strip(palette)}
            <h2>Shades &amp; tints</h2>
            {strip(shades, true)}
            <small>Select a swatch to use it as your main color.</small>
          </>
        )}
        {tab === 1 && (
          <>
            <div className="cs-line">
              <h2>Linear gradient</h2>
              <label>
                End color{' '}
                <input
                  type="color"
                  value={end}
                  onChange={(e) => setEnd(e.target.value.toUpperCase())}
                />
              </label>
              <label>
                {angle}°{' '}
                <input
                  aria-label="Angle"
                  type="range"
                  min="0"
                  max="360"
                  value={angle}
                  onChange={(e) => setAngle(+e.target.value)}
                />
              </label>
            </div>
            <div className="cs-preview" style={{ background: gradient }} />
            <div className="cs-line">
              <code>{gradient}</code>
              <button onClick={() => copy('background: ' + gradient + ';')}>
                <Copy /> Copy CSS
              </button>
            </div>
          </>
        )}
        {tab === 2 && (
          <>
            <div className="cs-line">
              <h2>Contrast ratio · {ratio.toFixed(2)}:1</h2>
              <label>
                Background{' '}
                <input
                  type="color"
                  value={bg}
                  onChange={(e) => setBg(e.target.value)}
                />
              </label>
              <button onClick={() => setBg(ink(color))}>
                Best black or white
              </button>
            </div>
            <div className="cs-preview" style={{ background: bg, color }}>
              <strong>Good morning</strong>Here’s how regular text looks on this
              background.
            </div>
            <div className="cs-line">
              {[4.5, 3, 7, 4.5].map((n, i) => (
                <span key={i}>
                  {['AA normal', 'AA large', 'AAA normal', 'AAA large'][i]} ·{' '}
                  <b>{ratio >= n ? 'Pass' : 'Fail'}</b>
                </span>
              ))}
            </div>
          </>
        )}
        {tab === 3 && (
          <>
            <div className="cs-line">
              <h2>Colors from an image</h2>
              <label className="cs-file">
                <ImagePlus />
                {busy ? 'Reading…' : 'Choose image'}
                <input
                  type="file"
                  disabled={busy}
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) void load(f)
                    e.target.value = ''
                  }}
                />
              </label>
            </div>
            <small>
              PNG, JPEG or WebP up to 25 MB. Your image stays on this device.
            </small>
            {error && <p role="alert">{error}</p>}
            {photo && <img src={photo} alt="Selected image" />}
            {swatches.length > 0 && (
              <>
                {strip(swatches)}
                <button onClick={() => copy(swatches.join(', '))}>
                  <Copy /> Copy image colors
                </button>
              </>
            )}
          </>
        )}
      </div>
      {message && <div role="status">{message}</div>}
    </div>
  )
}
