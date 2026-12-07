import { useEffect, useRef, useState } from 'react'
import { isFestiveSeason } from '../Data/seasonal'

const STORAGE_KEY = 'shopease-snow'
const MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const PUSH_RADIUS = 110

const readSaved = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

const SnowFall = () => {
  const canvasRef = useRef(null)
  const [enabled, setEnabled] = useState(readSaved)
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia(MOTION_QUERY).matches)
  const festive = isFestiveSeason()

  // Follow the visitor's "reduce motion" system setting, even if it changes while the page is open.
  useEffect(() => {
    const query = window.matchMedia(MOTION_QUERY)
    const onChange = () => setReduceMotion(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!festive || !enabled || reduceMotion) return undefined

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const mouse = { x: -9999, y: -9999 }
    let width = 0
    let height = 0
    let flakes = []
    let frame = null

    const makeFlake = (anywhere) => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -20,
      radius: 1.5 + Math.random() * 3,
      speed: 0.6 + Math.random() * 1.3,
      angle: Math.random() * Math.PI * 2,
      sway: 0.3 + Math.random() * 0.8,
      opacity: 0.55 + Math.random() * 0.45,
      // About a third of the flakes are drawn as real snowflake shapes.
      glyph: Math.random() < 0.33,
      turn: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
    })

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(120, Math.floor(width / 12))
      flakes = Array.from({ length: count }, () => makeFlake(true))
    }

    const onMouseMove = (event) => {
      mouse.x = event.clientX
      mouse.y = event.clientY
    }
    const onMouseLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      // A soft grey-blue glow keeps white flakes visible on the light page background.
      ctx.shadowColor = 'rgba(100, 116, 139, 0.6)'
      ctx.shadowBlur = 3
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      for (const flake of flakes) {
        flake.angle += 0.012
        flake.turn += flake.spin
        flake.y += flake.speed
        flake.x += Math.sin(flake.angle) * flake.sway

        // Flakes drift away from the mouse pointer.
        const dx = flake.x - mouse.x
        const dy = flake.y - mouse.y
        const distance = Math.hypot(dx, dy)
        if (distance < PUSH_RADIUS && distance > 0) {
          const force = (PUSH_RADIUS - distance) / PUSH_RADIUS
          flake.x += (dx / distance) * force * 4
          flake.y += (dy / distance) * force * 2
        }

        if (flake.y > height + 20) Object.assign(flake, makeFlake(false))
        if (flake.x > width + 20) flake.x = -20
        if (flake.x < -20) flake.x = width + 20

        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`
        if (flake.glyph) {
          ctx.save()
          ctx.translate(flake.x, flake.y)
          ctx.rotate(flake.turn)
          ctx.font = `${Math.round(flake.radius * 5.5)}px sans-serif`
          ctx.fillText('❄', 0, 0)
          ctx.restore()
        } else {
          ctx.beginPath()
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      frame = requestAnimationFrame(draw)
    }

    const stop = () => {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
    }

    // Pause while the tab is in the background to save battery.
    const onVisibility = () => {
      if (document.hidden) stop()
      else if (frame === null) frame = requestAnimationFrame(draw)
    }

    resize()
    frame = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('mouseleave', onMouseLeave)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseleave', onMouseLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [festive, enabled, reduceMotion])

  const toggle = () => {
    setEnabled((value) => {
      const next = !value
      try {
        localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
      } catch {
        /* storage unavailable: the choice just won't be remembered */
      }
      return next
    })
  }

  // Nothing at all outside December, or for visitors who asked for less motion.
  if (!festive || reduceMotion) return null

  return (
    <>
      {enabled && <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40" />}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={enabled}
        className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border border-orange-200 bg-white/95 px-4 py-2 text-sm font-bold text-gray-800 shadow-lg backdrop-blur transition hover:-translate-y-0.5 hover:border-orange-400 hover:text-orange-600"
      >
        <span aria-hidden="true">❄️</span>
        Snow: {enabled ? 'On' : 'Off'}
      </button>
    </>
  )
}

export default SnowFall
