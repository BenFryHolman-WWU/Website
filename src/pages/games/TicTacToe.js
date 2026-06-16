import { useState } from 'react'
import './games.css'

const WINNING_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
]

function calculateWinner(squares) {
  for (const [a,b,c] of WINNING_LINES)
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c])
      return { winner: squares[a], line: [a,b,c] }
  return null
}

function SquareCell({ value, onClick, highlight, nextPlayer, moveNumber }) {
  const empty = !value
  return (
    <button
      className={`square${value === 'X' ? ' x' : value === 'O' ? ' o' : ''}${highlight ? ' highlight' : ''}${empty ? ` hoverable ${nextPlayer === 'X' ? 'hover-x' : 'hover-o'}` : ''}`}
      onClick={onClick}
    >
      {value && <span className="square-value">{value}</span>}
      {value && <span className="move-number">#{moveNumber}</span>}
      {empty && <span className="hover-preview">{nextPlayer}</span>}
    </button>
  )
}

export default function TicTacToe() {
  const [squares,   setSquares]   = useState(Array(9).fill(null))
  const [moveOrder, setMoveOrder] = useState(Array(9).fill(null))
  const [xIsNext,   setXIsNext]   = useState(true)
  const [moveCount, setMoveCount] = useState(0)

  const result   = calculateWinner(squares)
  const isDraw   = !result && squares.every(Boolean)
  const gameOver = !!(result || isDraw)

  function handlePlay(index) {
    if (squares[index] || gameOver) return
    const nextSq = squares.slice()
    const nextMo = moveOrder.slice()
    const nextMc = moveCount + 1
    nextSq[index] = xIsNext ? 'X' : 'O'
    nextMo[index] = nextMc
    setSquares(nextSq)
    setMoveOrder(nextMo)
    setMoveCount(nextMc)
    setXIsNext(!xIsNext)
  }

  function handleReset() {
    setSquares(Array(9).fill(null))
    setMoveOrder(Array(9).fill(null))
    setMoveCount(0)
    setXIsNext(true)
  }

  const currentPlayer = xIsNext ? 'X' : 'O'
  let statusText, statusClass
  if (result) {
    statusText = `Player ${result.winner} wins!`
    statusClass = 'status won'
  } else if (isDraw) {
    statusText = "It's a draw!"
    statusClass = 'status draw'
  } else {
    statusText = `Player ${currentPlayer}'s turn`
    statusClass = 'status'
  }

  return (
    <div className="games-page">
      <h1>Tic-Tac-Toe</h1>
      <div className={statusClass}>{statusText}</div>
      <div className="board">
        {squares.map((val, i) => (
          <SquareCell
            key={i}
            value={val}
            onClick={() => handlePlay(i)}
            highlight={result?.line.includes(i)}
            nextPlayer={currentPlayer}
            moveNumber={moveOrder[i]}
          />
        ))}
      </div>
      <button className="reset-btn" onClick={handleReset}>New Game</button>
    </div>
  )
}
