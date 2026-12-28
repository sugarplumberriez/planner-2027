import { useEffect, useRef, useState } from 'react'
import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { PillButton, TplCard } from '../shared'

const PEN_COLORS = [
  { key: '#3e3731', label: 'Ink' },
  { key: '#627a5d', label: 'Sage' },
  { key: '#9e6b64', label: 'Blush' },
  { key: '#5c7c93', label: 'Mist' },
  { key: '#b89448', label: 'Ochre' },
  { key: '#7d6c92', label: 'Lavender' },
]

const CANVAS_WIDTH = 1000
const CANVAS_HEIGHT = 560

export default function DotGridNotesTemplate({ slug }) {
  const [saved, setSaved] = usePlannerStorage(`template-${slug}`, { imageData: '', notes: '' })
  const [penColor, setPenColor] = useState('#3e3731')
  const [penSize, setPenSize] = useState(2.5)
  const [isEraser, setIsEraser] = useState(false)

  const canvasRef = useRef(null)
  const drawingRef = useRef(false)
  const lastPointRef = useRef(null)

  // Hydrate saved canvas image once on mount
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    if (saved?.imageData) {
      const img = new Image()
      img.onload = () => {
        ctx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      }
      img.src = saved.imageData
    }
    // Only hydrate on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const getCoords = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = CANVAS_WIDTH / rect.width
    const scaleY = CANVAS_HEIGHT / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  const persistCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL('image/png')
    setSaved((prev) => ({ ...(prev ?? {}), imageData: dataUrl }), { immediate: true })
  }

  const handlePointerDown = (e) => {
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.setPointerCapture?.(e.pointerId)
    drawingRef.current = true
    const pt = getCoords(e)
    lastPointRef.current = pt

    const ctx = canvas.getContext('2d')
    ctx.beginPath()
    ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over'
    ctx.fillStyle = penColor
    ctx.arc(pt.x, pt.y, (isEraser ? penSize * 4 : penSize) / 2, 0, Math.PI * 2)
    ctx.fill()
  }

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const pt = getCoords(e)
    const prev = lastPointRef.current ?? pt

    ctx.beginPath()
    ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over'
    ctx.strokeStyle = penColor
    ctx.lineWidth = isEraser ? penSize * 5 : penSize
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.moveTo(prev.x, prev.y)
    ctx.lineTo(pt.x, pt.y)
    ctx.stroke()
    lastPointRef.current = pt
  }

  const handlePointerUp = () => {
    if (!drawingRef.current) return
    drawingRef.current = false
    lastPointRef.current = null
    persistCanvas()
  }

  const handleClear = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    setSaved((prev) => ({ ...(prev ?? {}), imageData: '' }), { immediate: true })
  }

  return (
    <div className="space-y-5">
      <TplCard
        title="Dot grid canvas"
        subtitle="Sketch, brainstorm, or handwrite with mouse or touch. Drawings save automatically in your browser."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {/* Pen color swatches */}
            <div className="flex items-center gap-1.5 rounded-full border border-oat bg-cream px-2.5 py-1">
              {PEN_COLORS.map((c) => {
                const active = !isEraser && penColor === c.key
                return (
                  <button
                    key={c.key}
                    type="button"
                    aria-label={`${c.label} pen`}
                    title={c.label}
                    onClick={() => {
                      setIsEraser(false)
                      setPenColor(c.key)
                    }}
                    className={`h-5 w-5 rounded-full border transition ${
                      active ? 'scale-110 border-ink ring-2 ring-ink/15' : 'border-paper/80 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.key }}
                  />
                )
              })}
            </div>

            {/* Size */}
            <select
              value={penSize}
              onChange={(e) => setPenSize(Number(e.target.value))}
              aria-label="Pen size"
              className="rounded-full border border-oat bg-cream px-2.5 py-1.5 text-[11px] text-ink outline-none"
            >
              <option value={1.5}>Fine</option>
              <option value={2.5}>Medium</option>
              <option value={5}>Bold</option>
            </select>

            <PillButton
              tone={isEraser ? 'bg-ink text-paper' : 'bg-sand/80 hover:bg-sand'}
              onClick={() => setIsEraser((v) => !v)}
            >
              {isEraser ? 'Eraser on' : 'Eraser'}
            </PillButton>

            <PillButton tone="bg-blush/70 hover:bg-blush" onClick={handleClear}>
              Clear
            </PillButton>
          </div>
        }
      >
        <div
          className="overflow-hidden rounded-2xl border border-oat/80 bg-paper shadow-inner"
          style={{
            backgroundImage: 'radial-gradient(circle, #c8bdb0 1.15px, transparent 1.15px)',
            backgroundSize: '24px 24px',
          }}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block w-full touch-none cursor-crosshair"
            aria-label="Dot grid drawing canvas"
          />
        </div>
      </TplCard>

      <TplCard title="Quick typed notes" subtitle="Optional companion text notes below the canvas">
        <textarea
          rows={4}
          value={saved?.notes ?? ''}
          onChange={(e) => setSaved((prev) => ({ ...(prev ?? {}), notes: e.target.value }))}
          placeholder="Type any accompanying notes here…"
          className="w-full resize-y rounded-2xl border border-oat/75 bg-cream/65 p-3.5 text-sm leading-relaxed text-ink outline-none focus:border-taupe focus:bg-paper"
        />
      </TplCard>
    </div>
  )
}
