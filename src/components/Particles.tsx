import { useEffect, useRef } from 'react'
export default function Particles() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!, still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, raf = 0, mx = -999, my = -999
    let dots: { x: number; y: number; vx: number; vy: number }[] = []
    const draw = () => {
      g.clearRect(0, 0, w, h)
      dots.forEach((d, i) => {
        if (!still) { d.x = (d.x + d.vx + w) % w; d.y = (d.y + d.vy + h) % h }
        g.fillStyle = i % 17 ? '#19C9E8' : '#E34455'; g.fillRect(d.x - 1.5, d.y - 1.5, 3, 3)
        const near = (x: number, y: number, max: number) => { const k = 1 - Math.hypot(d.x - x, d.y - y) / max; if (k > 0) { g.strokeStyle = `rgba(8,124,255,${k * .6})`; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(x, y); g.stroke() } }
        dots.slice(i + 1).forEach(o => near(o.x, o.y, 130)); near(mx, my, 190)
      })
      if (!still) raf = requestAnimationFrame(draw)
    }
    const size = () => {
      cancelAnimationFrame(raf); w = c.width = innerWidth; h = c.height = innerHeight
      dots = Array.from({ length: Math.min(90, Math.round(w * h / 16000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 })); draw()
    }
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY }
    size(); addEventListener('resize', size); addEventListener('pointermove', move)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('pointermove', move) }
  }, [])
  return <canvas ref={ref} className="particles" aria-hidden="true" />
}
