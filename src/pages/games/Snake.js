import { useState, useEffect, useRef, useCallback } from 'react'
import './games.css'

const SPEED_MS = [400, 300, 220, 165, 125, 95, 72, 55, 45, 40]

function posKey(r, c) { return r * 1000 + c }

function placeApples(size, occupied, count) {
  const pool = []
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++)
      if (!occupied.has(posKey(r, c))) pool.push(posKey(r, c))
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const result = new Set()
  for (let i = 0; i < Math.min(count, pool.length); i++) result.add(pool[i])
  return result
}

function useCellSize(boardSize) {
  const [cellSize, setCellSize] = useState(24)
  useEffect(() => {
    function calc() {
      const isMobile = window.innerWidth < 768
      const avW = window.innerWidth  - 32
      const avH = window.innerHeight - (isMobile ? 440 : 330)
      setCellSize(Math.max(8, Math.min(32, Math.floor(Math.min(avW, avH) / boardSize))))
    }
    calc()
    window.addEventListener('resize', calc)
    return () => window.removeEventListener('resize', calc)
  }, [boardSize])
  return cellSize
}

export default function Snake() {
  const [boardSize,  setBoardSize]  = useState(15)
  const [speed,      setSpeed]      = useState(5)
  const [appleCount, setAppleCount] = useState(3)
  const [phase,      setPhase]      = useState('idle')
  const [score,      setScore]      = useState(0)

  const [renderSnake,  setRenderSnake]  = useState([])
  const [renderApples, setRenderApples] = useState(new Set())

  const g = useRef({
    snake: [], snakeSet: new Set(),
    dir: [0, 1], nextDir: [0, 1],
    apples: new Set(),
    score: 0, boardSize: 15, appleCount: 3,
  })

  const timerRef = useRef(null)
  const cellSize = useCellSize(boardSize)

  function startGame() {
    clearInterval(timerRef.current)
    const mid = Math.floor(boardSize / 2)
    const snake = [[mid, mid], [mid, mid - 1], [mid, mid - 2]]
    const snakeSet = new Set(snake.map(([r, c]) => posKey(r, c)))
    const apples = placeApples(boardSize, snakeSet, appleCount)
    g.current = {
      snake, snakeSet, apples,
      dir: [0, 1], nextDir: [0, 1],
      score: 0, boardSize, appleCount,
    }
    setRenderSnake([...snake])
    setRenderApples(new Set(apples))
    setScore(0)
    setPhase('playing')
  }

  const tick = useCallback(() => {
    const { snake, snakeSet, dir, nextDir, apples, boardSize } = g.current

    const nd = (nextDir[0]+dir[0]===0 && nextDir[1]+dir[1]===0) ? dir : nextDir
    g.current.dir = nd

    const [hr, hc] = snake[0]
    const nr = hr + nd[0], nc = hc + nd[1]

    if (nr < 0 || nr >= boardSize || nc < 0 || nc >= boardSize) {
      clearInterval(timerRef.current); setPhase('over'); return
    }
    for (let i = 0; i < snake.length - 1; i++) {
      if (snake[i][0] === nr && snake[i][1] === nc) {
        clearInterval(timerRef.current); setPhase('over'); return
      }
    }

    const hk  = posKey(nr, nc)
    const ate = apples.has(hk)

    const newSnake   = [[nr, nc], ...snake]
    const newSnakeSet = new Set(snakeSet)
    newSnakeSet.add(hk)
    if (!ate) {
      const tail = snake[snake.length - 1]
      newSnake.pop()
      newSnakeSet.delete(posKey(tail[0], tail[1]))
    }

    const newApples = new Set(apples)
    if (ate) {
      newApples.delete(hk)
      const occ = new Set([...newSnakeSet, ...newApples])
      placeApples(boardSize, occ, 1).forEach(k => newApples.add(k))
      g.current.score++
      setScore(g.current.score)
    }

    g.current.snake    = newSnake
    g.current.snakeSet = newSnakeSet
    g.current.apples   = newApples

    setRenderSnake([...newSnake])
    if (ate) setRenderApples(new Set(newApples))
  }, [])

  useEffect(() => {
    if (phase !== 'playing') return
    timerRef.current = setInterval(tick, SPEED_MS[speed - 1])
    return () => clearInterval(timerRef.current)
  }, [phase, speed, tick])

  useEffect(() => {
    const arrows = { ArrowUp:[-1,0], ArrowDown:[1,0], ArrowLeft:[0,-1], ArrowRight:[0,1] }
    const wasd   = { w:[-1,0], s:[1,0], a:[0,-1], d:[0,1] }
    function onKey(e) {
      const d = arrows[e.key] || wasd[e.key]
      if (!d) return
      if (e.key.startsWith('Arrow')) e.preventDefault()
      g.current.nextDir = d
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    let touchStart = null
    function onTouchStart(e) {
      const t = e.touches[0]
      touchStart = { x: t.clientX, y: t.clientY }
    }
    function onTouchEnd(e) {
      if (!touchStart) return
      const dx = e.changedTouches[0].clientX - touchStart.x
      const dy = e.changedTouches[0].clientY - touchStart.y
      touchStart = null
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return
      if (Math.abs(dx) > Math.abs(dy)) {
        g.current.nextDir = dx > 0 ? [0, 1] : [0, -1]
      } else {
        g.current.nextDir = dy > 0 ? [1, 0] : [-1, 0]
      }
    }
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend',   onTouchEnd,   { passive: true })
    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend',   onTouchEnd)
    }
  }, [])

  useEffect(() => () => clearInterval(timerRef.current), [])

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)) }

  const headKey = renderSnake.length ? posKey(renderSnake[0][0], renderSnake[0][1]) : -1
  const bodySet = new Set(renderSnake.slice(1).map(([r, c]) => posKey(r, c)))
  const size    = g.current.boardSize || boardSize

  return (
    <div className="games-page snake-page">
      <h1>Snake</h1>

      <div className="snake-settings">
        <div className="snake-setting">
          <span className="snake-setting-label">Board</span>
          <input
            type="number" min="10" max="30" value={boardSize}
            onChange={e => setBoardSize(clamp(Number(e.target.value) || 10, 10, 30))}
            className="snake-number-input"
            disabled={phase === 'playing'}
          />
        </div>
        <div className="snake-setting">
          <span className="snake-setting-label">Speed</span>
          <input
            type="number" min="1" max="10" value={speed}
            onChange={e => setSpeed(clamp(Number(e.target.value) || 1, 1, 10))}
            className="snake-number-input"
            disabled={phase === 'playing'}
          />
        </div>
        <div className="snake-setting">
          <span className="snake-setting-label">Apples</span>
          <input
            type="number" min="1" max="10" value={appleCount}
            onChange={e => setAppleCount(clamp(Number(e.target.value) || 1, 1, 10))}
            className="snake-number-input"
            disabled={phase === 'playing'}
          />
        </div>
      </div>

      <div className="snake-hud">
        <span className="snake-score">Score: <strong>{score}</strong></span>
        <button className="reset-btn" onClick={startGame} disabled={phase === 'playing'}>
          {phase === 'idle' ? 'Start' : 'New Game'}
        </button>
      </div>

      {phase === 'over' && (
        <div className="status lost">Game over</div>
      )}

      {phase !== 'idle' && (
        <div
          className="snake-board"
          style={{ gridTemplateColumns: `repeat(${size}, ${cellSize}px)` }}
        >
          {Array.from({ length: size }, (_, r) =>
            Array.from({ length: size }, (_, c) => {
              const k = posKey(r, c)
              let cls = 'snake-cell'
              if      (k === headKey)       cls += ' snake-head'
              else if (bodySet.has(k))      cls += ' snake-body'
              else if (renderApples.has(k)) cls += ' snake-apple'
              return <div key={k} className={cls} style={{ width: cellSize, height: cellSize }} />
            })
          )}
        </div>
      )}

      {phase === 'idle' && (
        <p className="snake-hint">Arrow keys, WASD, or swipe to control</p>
      )}

      {phase !== 'idle' && (
        <div className="snake-dpad">
          <div />
          <button className="dpad-btn" onPointerDown={() => { g.current.nextDir = [-1, 0] }}>▲</button>
          <div />
          <button className="dpad-btn" onPointerDown={() => { g.current.nextDir = [0, -1] }}>◀</button>
          <div className="dpad-center" />
          <button className="dpad-btn" onPointerDown={() => { g.current.nextDir = [0, 1] }}>▶</button>
          <div />
          <button className="dpad-btn" onPointerDown={() => { g.current.nextDir = [1, 0] }}>▼</button>
          <div />
        </div>
      )}
    </div>
  )
}
