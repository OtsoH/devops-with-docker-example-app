import { useRef, useState } from 'react'

// State machine: idle -> arming -> go -> result -> idle
const LABELS = {
  idle: 'Start',
  arming: 'Wait for green…',
  go: 'CLICK!',
  result: 'Try again',
  early: 'Too soon! Try again',
}

export default function App() {
  const [state, setState] = useState('idle')
  const [reaction, setReaction] = useState(null)
  const [best, setBest] = useState(null)
  const timeoutRef = useRef(null)
  const startRef = useRef(0)

  async function handleClick() {
    // Start a new round.
    if (state === 'idle' || state === 'result' || state === 'early') {
      setReaction(null)
      setState('arming')
      let delayMs = 1500 + Math.floor(Math.random() * 3500) // fallback
      try {
        const res = await fetch('/api/start')
        const data = await res.json()
        delayMs = data.delayMs
      } catch {
        // offline fallback: use local random delay
      }
      timeoutRef.current = setTimeout(() => {
        startRef.current = performance.now()
        setState('go')
      }, delayMs)
      return
    }

    // Clicked too early — before the button turned green.
    if (state === 'arming') {
      clearTimeout(timeoutRef.current)
      setState('early')
      return
    }

    // Green is showing — measure reaction time.
    if (state === 'go') {
      const ms = Math.round(performance.now() - startRef.current)
      setReaction(ms)
      setState('result')
      try {
        const res = await fetch('/api/score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reactionMs: ms }),
        })
        const data = await res.json()
        setBest(data.best)
      } catch {
        // ignore network errors for scoring
      }
    }
  }

  return (
    <main className="app">
      <h1>Reaction Timer</h1>
      <p className="hint">
        Click <strong>Start</strong>, wait for green, then click as fast as you can.
      </p>

      <button className={`pad pad-${state}`} onClick={handleClick}>
        {LABELS[state]}
      </button>

      <div className="scores">
        {reaction !== null && <p>You: <strong>{reaction} ms</strong></p>}
        {best !== null && <p>Best: <strong>{best} ms</strong></p>}
      </div>
    </main>
  )
}
