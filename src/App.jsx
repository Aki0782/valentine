import { useLayoutEffect, useRef, useState } from 'react'
import './App.css'

const memeUrl = 'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif'

function App() {
  const containerRef = useRef(null)
  const ctaZoneRef = useRef(null)
  const yesButtonRef = useRef(null)
  const noButtonRef = useRef(null)
  const [noPos, setNoPos] = useState(null)
  const [noReady, setNoReady] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)

  // Place the "No" button after the layout is known
  useLayoutEffect(() => {
    const positionButton = () => {
      if (!ctaZoneRef.current || !noButtonRef.current || !yesButtonRef.current) return

      const zoneRect = ctaZoneRef.current.getBoundingClientRect()
      const yesRect = yesButtonRef.current.getBoundingClientRect()
      const btnRect = noButtonRef.current.getBoundingClientRect()
      const paddingX = 8
      const paddingY = 0

      const gap = 18
      let nextLeft = yesRect.left - zoneRect.left + yesRect.width + gap
      let nextTop =
        yesRect.top - zoneRect.top + (yesRect.height - btnRect.height) / 2

      const maxLeft = zoneRect.width - btnRect.width - paddingX
      const maxTop = zoneRect.height - btnRect.height - paddingY

      nextLeft = Math.min(Math.max(nextLeft, paddingX), maxLeft)
      nextTop = Math.min(Math.max(nextTop, paddingY), maxTop)

      setNoPos({
        left: nextLeft,
        top: nextTop,
      })
      setNoReady(true)
    }

    positionButton()
    window.addEventListener('resize', positionButton)
    return () => window.removeEventListener('resize', positionButton)
  }, [])

  const moveNoButton = (event) => {
    if (!noReady || !ctaZoneRef.current || !noButtonRef.current || !yesButtonRef.current)
      return

    const containerRect = ctaZoneRef.current.getBoundingClientRect()
    const btnRect = noButtonRef.current.getBoundingClientRect()
    const yesRect = yesButtonRef.current.getBoundingClientRect()
    const cursor = { x: event.clientX, y: event.clientY }
    const btnCenter = {
      x: btnRect.left + btnRect.width / 2,
      y: btnRect.top + btnRect.height / 2,
    }

    const distance = Math.hypot(cursor.x - btnCenter.x, cursor.y - btnCenter.y)
    const safeRadius = 120
    const padding = 8

    const intersectsYes = (l, t) =>
      l + btnRect.width > yesRect.left - containerRect.left + padding &&
      l < yesRect.left - containerRect.left + yesRect.width + padding &&
      t + btnRect.height > yesRect.top - containerRect.top - padding &&
      t < yesRect.top - containerRect.top + yesRect.height + padding

    const cursorInsideButton =
      cursor.x >= btnRect.left &&
      cursor.x <= btnRect.right &&
      cursor.y >= btnRect.top &&
      cursor.y <= btnRect.bottom

    if (distance < safeRadius || cursorInsideButton) {
      const maxLeft = containerRect.width - btnRect.width - padding
      const maxTop = containerRect.height - btnRect.height - padding

      const findSpot = () => {
        for (let i = 0; i < 10; i += 1) {
          const angle = Math.random() * Math.PI * 2
          const move = 260 + Math.random() * 120
          let candidateLeft =
            btnRect.left -
            containerRect.left +
            Math.cos(angle) * move +
            (Math.random() * 60 - 30)
          let candidateTop =
            btnRect.top -
            containerRect.top +
            Math.sin(angle) * move +
            (Math.random() * 60 - 30)

          candidateLeft = Math.min(Math.max(candidateLeft, padding), maxLeft)
          candidateTop = Math.min(Math.max(candidateTop, padding), maxTop)

          const candidateCenter = {
            x: containerRect.left + candidateLeft + btnRect.width / 2,
            y: containerRect.top + candidateTop + btnRect.height / 2,
          }
          const farEnough =
            Math.hypot(candidateCenter.x - cursor.x, candidateCenter.y - cursor.y) >
            safeRadius + 20

          if (farEnough && !intersectsYes(candidateLeft, candidateTop)) {
            return { left: candidateLeft, top: candidateTop }
          }
        }

        return {
          left: Math.min(Math.max(containerRect.width / 2 - btnRect.width / 2, padding), maxLeft),
          top: padding,
        }
      }

      setNoPos(findSpot())
    }
  }

  const handleYesClick = () => {
    setShowCelebration(true)
  }

  return (
    <div className="page" onMouseMove={moveNoButton}>
      <div className="ambient-glow" />
      <main className="card" ref={containerRef}>
        <div className="topline">Valentine&apos;s Day · 2026</div>
        <h1>
          Shabda Verma,
          <br />
          Will you be my Valentine?
        </h1>
        <p className="promise">
          Pinky promise to plan surprise dessert runs, write you silly love notes, and be your
          partner-in-crime for every cozy movie night.
        </p>

        <div className="cta-zone" ref={ctaZoneRef}>
          <button className="btn yes" ref={yesButtonRef} onClick={handleYesClick}>
            Yes, absolutely
          </button>
          <button
            className="btn no"
            ref={noButtonRef}
            onMouseEnter={moveNoButton}
            style={
              noPos
                ? {
                    left: `${noPos.left}px`,
                    top: `${noPos.top}px`,
                    opacity: 1,
                    visibility: 'visible',
                  }
                : { opacity: 0, visibility: 'hidden' }
            }
            data-ready={noReady}
          >
            No
          </button>
        </div>
      </main>

      {showCelebration && (
        <div className="celebration">
          <div className="celebration-card">
            <p className="cheer">Great choice! 🫶</p>
            <img src={memeUrl} alt="Celebration dance" />
            <p className="note">Prepare for a day full of laughter and cheesy surprises.</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
