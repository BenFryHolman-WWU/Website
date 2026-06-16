import { useState, useEffect, useRef } from 'react'
import './games.css'

const DIFFICULTIES = [
  { label: 'Easy',   rows: 9,  cols: 9,  mines: 10, cellSize: 40 },
  { label: 'Medium', rows: 16, cols: 16, mines: 25, cellSize: 30 },
  { label: 'Hard',   rows: 20, cols: 20, mines: 50, cellSize: 24 },
]

const NUM_COLORS = ['', '#0969da', '#1a7f37', '#cf222e', '#0550ae', '#a40e26', '#0a6d6d', '#111', '#666']

function RedX() {
  return (
    <svg viewBox="0 0 14 14" width="52%" height="52%" style={{ display: 'block' }}>
      <line x1="2" y1="2" x2="12" y2="12" stroke="#cf222e" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="12" y1="2" x2="2" y2="12" stroke="#cf222e" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function Mine() {
  return (
    <svg viewBox="0 0 14 14" width="55%" height="55%" style={{ display: 'block' }}>
      <circle cx="7" cy="7" r="4" fill="#111" />
      <line x1="7" y1="1" x2="7" y2="13" stroke="#111" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="1" y1="7" x2="13" y2="7" stroke="#111" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="3" y1="3" x2="11" y2="11" stroke="#111" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="11" y1="3" x2="3" y2="11" stroke="#111" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function createEmpty(rows, cols) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ mine: false, revealed: false, flagged: false, adjacent: 0 }))
  )
}

function buildBoard(rows, cols, mines, safeR, safeC) {
  const safe = new Set()
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      const nr = safeR + dr, nc = safeC + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols)
        safe.add(nr * cols + nc)
    }

  const pool = []
  for (let i = 0; i < rows * cols; i++)
    if (!safe.has(i)) pool.push(i)

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]]
  }

  const board = createEmpty(rows, cols)
  for (let i = 0; i < mines; i++)
    board[Math.floor(pool[i] / cols)][pool[i] % cols].mine = true

  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (board[r][c].mine) continue
      let count = 0
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].mine) count++
        }
      board[r][c].adjacent = count
    }

  return board
}

function cloneBoard(board) {
  return board.map(row => row.map(cell => ({ ...cell })))
}

function floodReveal(board, rows, cols, startR, startC) {
  const b       = cloneBoard(board)
  const queue   = [[startR, startC]]
  const visited = new Set()

  while (queue.length) {
    const [r, c] = queue.shift()
    const key = r * cols + c
    if (visited.has(key)) continue
    visited.add(key)

    if (r < 0 || r >= rows || c < 0 || c >= cols) continue
    if (b[r][c].mine || b[r][c].flagged || b[r][c].revealed) continue

    b[r][c].revealed = true

    if (b[r][c].adjacent === 0) {
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++)
          if (dr !== 0 || dc !== 0)
            queue.push([r + dr, c + dc])
    }
  }

  return b
}

function checkWin(board, rows, cols, mines) {
  let revealed = 0
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (board[r][c].revealed) revealed++
  return revealed === rows * cols - mines
}

function useCellSize(diff) {
  const [cellSize, setCellSize] = useState(DIFFICULTIES[diff].cellSize)

  useEffect(() => {
    function calc() {
      const { rows, cols, cellSize: max } = DIFFICULTIES[diff]
      const GAP = 3
      const isMobile = window.innerWidth < 640
      const availW = window.innerWidth  - 32
      const availH = window.innerHeight - (isMobile ? 230 : 310)
      const byW = Math.floor((availW - (cols - 1) * GAP) / cols)
      const byH = Math.floor((availH - (rows - 1) * GAP) / rows)
      setCellSize(Math.max(16, Math.min(max, byW, byH)))
    }
    calc()
    window.addEventListener('resize', calc)
    return () => window.removeEventListener('resize', calc)
  }, [diff])

  return cellSize
}

export default function Minesweeper() {
  const [diff,        setDiff]        = useState(0)
  const [board,       setBoard]       = useState(() => createEmpty(9, 9))
  const [sliderLocked, setSliderLocked] = useState(false)
  const [boardBuilt,  setBoardBuilt]  = useState(false)
  const [gameOver,    setGameOver]    = useState(null)
  const [time,        setTime]        = useState(0)
  const [flagMode,    setFlagMode]    = useState(false)
  const timerRef = useRef(null)

  const { rows, cols, mines } = DIFFICULTIES[diff]
  const cellSize = useCellSize(diff)

  function startTimer() {
    if (timerRef.current) return
    timerRef.current = setInterval(() => setTime(t => t + 1), 1000)
  }
  function stopTimer() {
    clearInterval(timerRef.current)
    timerRef.current = null
  }

  useEffect(() => () => stopTimer(), [])

  function resetGame(d = diff) {
    stopTimer()
    const { rows, cols } = DIFFICULTIES[d]
    setBoard(createEmpty(rows, cols))
    setSliderLocked(false)
    setBoardBuilt(false)
    setGameOver(null)
    setTime(0)
    setFlagMode(false)
  }

  function toggleFlag(r, c) {
    if (gameOver || board[r][c].revealed) return
    if (!board[r][c].flagged && flagCount >= mines) return
    const nb = cloneBoard(board)
    nb[r][c].flagged = !nb[r][c].flagged
    setBoard(nb)
    if (!sliderLocked) setSliderLocked(true)
  }

  function handleDiffChange(val) {
    const d = Number(val)
    setDiff(d)
    resetGame(d)
  }

  function handleClick(r, c) {
    if (flagMode) { toggleFlag(r, c); return }
    if (gameOver || board[r][c].revealed || board[r][c].flagged) return

    let b = board
    if (!boardBuilt) {
      b = buildBoard(rows, cols, mines, r, c)
      setBoardBuilt(true)
      setSliderLocked(true)
      startTimer()
    }

    if (b[r][c].mine) {
      const nb = cloneBoard(b)
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < cols; j++)
          if (nb[i][j].mine) nb[i][j].revealed = true
      nb[r][c].exploded = true
      setBoard(nb)
      setGameOver('lost')
      stopTimer()
      return
    }

    const floodThreshold = Math.ceil(3 * (rows * cols) / 81)
    const minesRemaining = mines - b.flat().filter(cell => cell.flagged).length

    let nb
    if (b[r][c].adjacent === 0 && minesRemaining >= floodThreshold) {
      nb = floodReveal(b, rows, cols, r, c)
    } else {
      nb = cloneBoard(b)
      nb[r][c].revealed = true
    }
    setBoard(nb)
    if (checkWin(nb, rows, cols, mines)) {
      setGameOver('won')
      stopTimer()
    }
  }

  function handleRightClick(e, r, c) {
    e.preventDefault()
    toggleFlag(r, c)
  }

  const flagCount  = board.flat().filter(c => c.flagged).length
  const remaining  = mines - flagCount
  const formatTime = t => {
    const h = Math.floor(t / 3600)
    const m = Math.floor((t % 3600) / 60)
    const s = t % 60
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  }

  return (
    <div className="games-page ms-page">
      <div key={diff} className="ms-content">
      <h1>Minesweeper</h1>

      <div className="difficulty">
        <span className={`diff-label ${diff === 0 ? 'diff-active' : ''}`}>Easy</span>
        <input
          type="range" min="0" max="2" step="1"
          value={diff}
          onChange={e => handleDiffChange(e.target.value)}
          className="diff-slider"
          disabled={sliderLocked}
        />
        <span className={`diff-label ${diff === 2 ? 'diff-active' : ''}`}>Hard</span>
      </div>

      <div className="ms-hud">
        <div className="ms-hud-item">
          <span className="ms-hud-label">Mines</span>
          <span className="ms-hud-value">{Math.max(0, remaining)}</span>
        </div>
        <div className="ms-hud-actions">
          <button className="ms-reset" onClick={() => resetGame()} disabled={!sliderLocked}>New Game</button>
          <button
            className={`ms-flag-btn${flagMode ? ' ms-flag-active' : ''}`}
            onClick={() => setFlagMode(f => !f)}
            disabled={!!gameOver}
          >
            {flagMode ? 'Flagging' : 'Reveal'}
          </button>
        </div>
        <div className="ms-hud-item">
          <span className="ms-hud-label">Time</span>
          <span className="ms-hud-value ms-timer">{formatTime(time)}</span>
        </div>
      </div>

      {gameOver && (
        <div className={`status ${gameOver === 'won' ? 'won' : 'lost'}`}>
          {gameOver === 'won' ? 'You win!' : 'You lose!'}
        </div>
      )}

      <div
        className="ms-board"
        style={{ gridTemplateColumns: `repeat(${cols}, ${cellSize}px)` }}
      >
        {board.map((row, r) => row.map((cell, c) => {
          let cls = 'ms-cell'
          if (cell.revealed)
            cls += cell.mine ? (cell.exploded ? ' ms-exploded' : ' ms-mine') : ' ms-revealed'

          return (
            <button
              key={`${r}-${c}`}
              className={cls}
              style={{
                width: cellSize, height: cellSize,
                fontSize: cellSize * 0.42, fontWeight: 700,
                ...(cell.revealed && !cell.mine && cell.adjacent > 0
                  ? { color: NUM_COLORS[cell.adjacent] } : {}),
              }}
              onClick={() => handleClick(r, c)}
              onContextMenu={e => handleRightClick(e, r, c)}
            >
              {cell.flagged && !cell.revealed
                ? <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', ...(gameOver ? { animationName: 'flag-remove', animationDuration: '0.4s', animationDelay: `${Math.min((r * cols + c) * 10, 500)}ms`, animationFillMode: 'forwards' } : {}) }}><RedX /></div>
                : cell.revealed && cell.mine && !cell.exploded
                ? <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', animationName: 'mine-pop', animationDuration: '0.35s', animationDelay: `${Math.min((r * cols + c) * 12, 1500)}ms`, animationFillMode: 'both' }}><Mine /></div>
                : cell.revealed && cell.mine
                ? <Mine />
                : cell.revealed && cell.adjacent > 0
                ? cell.adjacent
                : null}
            </button>
          )
        }))}
      </div>
      </div>
    </div>
  )
}
