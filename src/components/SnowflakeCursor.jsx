import { useEffect, useRef, useState } from 'react'
import { isFestiveSeason } from '../Data/seasonal'

const MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const POINTER_QUERY = '(hover: hover) and (pointer: fine)'
const MAX_FLAKES = 24
const FLAKE_LIFETIME = 900

const SnowflakeCursor = () => {
  const [flakes, setFlakes] = useState([])
  const [active, setActive] = useState(false)
  const nextId = useRef(0)
  const lastSpawn = useRef(0)
  const timers = useRef(new Set())

  useEffect(() => {
    const motionQuery = window.matchMedia(MOTION_QUERY)
    const pointerQuery = window.matchMedia(POINTER_QUERY)
    const updateAvailability = () => {
      setActive(isFestiveSeason() && pointerQuery.matches && !motionQuery.matches)
    }

    updateAvailability()
    motionQuery.addEventListener('change', updateAvailability)
    pointerQuery.addEventListener('change', updateAvailability)
    return () => {
      motionQuery.removeEventListener('change', updateAvailability)
      pointerQuery.removeEventListener('change', updateAvailability)
    }
  }, [])

  useEffect(() => {
    if (!active) {
      setFlakes([])
      return undefined
    }

    const onPointerMove = (event) => {
      const now = performance.now()
      if (now - lastSpawn.current < 45) return
      lastSpawn.current = now

      const id = nextId.current++
      const flake = {
        id,
        x: event.clientX,
        y: event.clientY,
        size: 10 + Math.random() * 9,
        driftX: `${-22 + Math.random() * 44}px`,
        driftY: `${18 + Math.random() * 30}px`,
      }
      setFlakes((current) => [...current.slice(-(MAX_FLAKES - 1)), flake])

      const timer = window.setTimeout(() => {
        setFlakes((current) => current.filter((item) => item.id !== id))
        timers.current.delete(timer)
      }, FLAKE_LIFETIME)
      timers.current.add(timer)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      timers.current.forEach((timer) => window.clearTimeout(timer))
      timers.current.clear()
    }
  }, [active])

  if (!active) return null

  return (
    <div className="snowflake-cursor-trail" aria-hidden="true">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake-cursor-trail__flake"
          style={{
            left: flake.x,
            top: flake.y,
            fontSize: flake.size,
            '--trail-drift-x': flake.driftX,
            '--trail-drift-y': flake.driftY,
          }}
        >
          {'\u2744'}
        </span>
      ))}
    </div>
  )
}

export default SnowflakeCursor
