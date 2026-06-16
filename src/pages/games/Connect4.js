import { useState, useEffect } from 'react'
import './games.css'

const ROWS = 6
const COLS = 7
const GAP  = 6
const PAD  = 12

function useC4CellSize() {
  const [cell, setCell] = useState(50)
  useEffect(() => {
    function calc() {
      const avW = window.innerWidth - 48
      setCell(Math.max(30, Math.min(50, Math.floor((avW - PAD * 2 - GAP * (COLS - 1)) / COLS))))
    }
    calc()
    window.addEventListener('resize', calc)
    return () => window.removeEventListener('resize', calc)
  }, [])
  return cell
}

function checkWinner(board) {
  const dirs = [[0,1],[1,0],[1,1],[1,-1]]
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board[r][c]
      if (!p) continue
      for (const [dr, dc] of dirs) {
        const cells = [[r, c]]
        for (let k = 1; k < 4; k++) {
          const nr = r + dr*k, nc = c + dc*k
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || board[nr][nc] !== p) break
          cells.push([nr, nc])
        }
        if (cells.length === 4) return { winner: p, cells }
      }
    }
  }
  return null
}

export default function Connect4() {
  const CELL = useC4CellSize()
  const [board,    setBoard]    = useState(() => Array.from({ length: ROWS }, () => Array(COLS).fill(0)))
  const [p1Next,   setP1Next]   = useState(true)
  const [result,   setResult]   = useState(null)
  const [hoverCol, setHoverCol] = useState(null)
  const [dropping, setDropping] = useState(null)

  const isDraw   = !result && board[0].every(cell => cell !== 0)
  const gameOver = !!(result || isDraw)
  const winMap = new Map(result?.cells.map(([r, c], i) => [r * COLS + c, i + 1]) ?? [])

  function getDropRow(col) {
    for (let r = ROWS - 1; r >= 0; r--)
      if (board[r][col] === 0) return r
    return -1
  }

  function handleClick(col) {
    if (gameOver || dropping) return
    const row = getDropRow(col)
    if (row === -1) return
    const nb = board.map(r => [...r])
    nb[row][col] = p1Next ? 1 : 2
    setBoard(nb)
    const res = checkWinner(nb)
    setDropping({ row, col, nextP1: !p1Next, nextResult: res || null })
  }

  function handleDropEnd() {
    if (!dropping) return
    const { nextResult, nextP1 } = dropping
    setDropping(null)
    if (nextResult) setResult(nextResult)
    else setP1Next(nextP1)
  }

  function handleReset() {
    setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(0)))
    setP1Next(true)
    setResult(null)
    setHoverCol(null)
    setDropping(null)
  }

  const current = p1Next ? 1 : 2

  let statusText, statusClass
  if (result) {
    statusText = `Player ${result.winner} wins!`
    statusClass = 'status won'
  } else if (isDraw) {
    statusText = "It's a draw!"
    statusClass = 'status draw'
  } else {
    statusText = `Player ${current}'s turn`
    statusClass = `status c4-turn-${current}`
  }

  return (
    <div className="games-page">
      <h1>Connect-4</h1>
      <div className={statusClass}>{statusText}</div>

      <div className="c4-container" style={{ '--c4-cell': `${CELL}px` }} onMouseLeave={() => setHoverCol(null)}>
        <div className="c4-arrows">
          {Array.from({ length: COLS }, (_, c) => {
            const full   = getDropRow(c) === -1
            const active = hoverCol === c && !gameOver && !dropping && !full
            return (
              <div
                key={c}
                className={`c4-arrow${active ? ` c4-arrow-active c4-arrow-p${current}` : ''}${full ? ' c4-arrow-full' : ''}`}
                onClick={() => handleClick(c)}
                onMouseEnter={() => !gameOver && !dropping && setHoverCol(c)}
              >▼</div>
            )
          })}
        </div>

        <div className="c4-board">
          {Array.from({ length: ROWS }, (_, r) =>
            Array.from({ length: COLS }, (_, c) => {
              const cell       = board[r][c]
              const idx        = r * COLS + c
              const isDropping = dropping?.row === r && dropping?.col === c
              const dropFrom   = -(PAD + r * (CELL + GAP) + CELL / 3)
              const winPos = winMap.get(idx)

              let cls = 'c4-cell'
              if      (cell === 1) cls += ' c4-p1'
              else if (cell === 2) cls += ' c4-p2'
              if (winPos)     cls += ' c4-win'
              if (isDropping) cls += ' c4-dropping'

              return (
                <div
                  key={idx}
                  className={cls}
                  style={{
                    ...(isDropping ? { '--c4-drop-from': `${dropFrom}px` } : {}),
                    ...(winPos     ? { '--c4-win-delay': `${(winPos - 1) * 160}ms` } : {}),
                  }}
                  onClick={() => handleClick(c)}
                  onMouseEnter={() => !gameOver && !dropping && setHoverCol(c)}
                  onAnimationEnd={isDropping ? handleDropEnd : undefined}
                />
              )
            })
          )}
        </div>
      </div>

      <button className="reset-btn" onClick={handleReset}>New Game</button>
    </div>
  )
}
