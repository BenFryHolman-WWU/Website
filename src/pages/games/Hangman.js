import { useState, useEffect, useCallback, useRef } from 'react'
import './games.css'

const MAX_WRONG = 6
const VOWELS = new Set('aeiou')

const DIFFICULTY = [
  { label: 'Easy',   min: 4, max: 5 },
  { label: 'Medium', min: 6, max: 7 },
  { label: 'Hard',   min: 8, max: 10 },
]

function isGoodWord(w) {
  if (!/^[a-z]{4,10}$/.test(w)) return false
  if (![...w].some(c => VOWELS.has(c))) return false
  let consec = 0
  for (const c of w) {
    consec = VOWELS.has(c) ? 0 : consec + 1
    if (consec > 3) return false
  }
  return true
}

function pickFrom(list) {
  return list[Math.floor(Math.random() * list.length)]
}

function HangmanSVG({ wrong, lost }) {
  return (
    <svg className="hangman-svg" viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg">
      <line x1="20" y1="210" x2="180" y2="210" strokeWidth="4" strokeLinecap="round" />
      <line x1="60" y1="210" x2="60"  y2="20"  strokeWidth="4" strokeLinecap="round" />
      <line x1="60" y1="20"  x2="130" y2="20"  strokeWidth="4" strokeLinecap="round" />
      <line x1="130" y1="20" x2="130" y2="45"  strokeWidth="4" strokeLinecap="round" />
      {wrong >= 1 && <circle cx="130" cy="60" r="15" strokeWidth="3" fill="none" />}
      {lost && <>
        <line x1="123" y1="53" x2="127" y2="57" strokeWidth="2" strokeLinecap="round" />
        <line x1="127" y1="53" x2="123" y2="57" strokeWidth="2" strokeLinecap="round" />
        <line x1="133" y1="53" x2="137" y2="57" strokeWidth="2" strokeLinecap="round" />
        <line x1="137" y1="53" x2="133" y2="57" strokeWidth="2" strokeLinecap="round" />
      </>}
      {wrong >= 2 && <line x1="130" y1="75"  x2="130" y2="130" strokeWidth="3" strokeLinecap="round" />}
      {wrong >= 3 && <line x1="130" y1="90"  x2="105" y2="115" strokeWidth="3" strokeLinecap="round" />}
      {wrong >= 4 && <line x1="130" y1="90"  x2="155" y2="115" strokeWidth="3" strokeLinecap="round" />}
      {wrong >= 5 && <line x1="130" y1="130" x2="105" y2="160" strokeWidth="3" strokeLinecap="round" />}
      {wrong >= 6 && <line x1="130" y1="130" x2="155" y2="160" strokeWidth="3" strokeLinecap="round" />}
    </svg>
  )
}

const KEYBOARD_ROWS = [
  ['q','w','e','r','t','y','u','i','o','p'],
  ['a','s','d','f','g','h','j','k','l'],
  ['z','x','c','v','b','n','m'],
]

export default function Hangman() {
  const allWords   = useRef([])
  const [word,       setWord]       = useState('')
  const [guessed,    setGuessed]    = useState(new Set())
  const [loading,    setLoading]    = useState(true)
  const [difficulty, setDifficulty] = useState(0)

  useEffect(() => {
    fetch('/words.txt')
      .then(r => r.text())
      .then(text => {
        allWords.current = text.split('\n').map(w => w.trim()).filter(isGoodWord)
        setWord(pickFrom(wordsForDiff(allWords.current, 0)))
        setLoading(false)
      })
  }, [])

  function wordsForDiff(list, diff) {
    const { min, max } = DIFFICULTY[diff]
    return list.filter(w => w.length >= min && w.length <= max)
  }

  function handleDiffChange(val) {
    const d = Number(val)
    setDifficulty(d)
    setWord(pickFrom(wordsForDiff(allWords.current, d)))
    setGuessed(new Set())
  }

  const wrongGuesses = [...guessed].filter(l => !word.includes(l))
  const wrong  = wrongGuesses.length
  const won    = word.length > 0 && [...word].every(l => guessed.has(l))
  const lost   = wrong >= MAX_WRONG
  const gameOver = won || lost

  const guess = useCallback((letter) => {
    if (gameOver || guessed.has(letter)) return
    setGuessed(prev => new Set([...prev, letter]))
  }, [gameOver, guessed])

  useEffect(() => {
    function onKey(e) {
      const l = e.key.toLowerCase()
      if (/^[a-z]$/.test(l)) guess(l)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [guess])

  function handleReset() {
    setWord(pickFrom(wordsForDiff(allWords.current, difficulty)))
    setGuessed(new Set())
  }

  if (loading) return <div className="games-page"><p className="status">Loading words…</p></div>

  let statusText, statusClass
  if (won) {
    statusText = `The word was "${word}"`
    statusClass = 'status won'
  } else if (lost) {
    statusText = `The word was "${word}"`
    statusClass = 'status lost'
  } else {
    statusText = `${MAX_WRONG - wrong} wrong guess${MAX_WRONG - wrong === 1 ? '' : 'es'} remaining`
    statusClass = 'status'
  }

  return (
    <div className="games-page">
      <h1>Hangman</h1>

      <div className="difficulty">
        <span className={`diff-label ${difficulty === 0 ? 'diff-active' : ''}`}>Easy</span>
        <input
          type="range" min="0" max="2" step="1"
          value={difficulty}
          onChange={e => handleDiffChange(e.target.value)}
          className="diff-slider"
          disabled={guessed.size > 0}
        />
        <span className={`diff-label ${difficulty === 2 ? 'diff-active' : ''}`}>Hard</span>
      </div>

      <div className={statusClass}>{statusText}</div>
      <HangmanSVG wrong={wrong} lost={lost} />

      <div className="word-display">
        {[...word].map((letter, i) => {
          const revealed = lost && !guessed.has(letter)
          return (
            <span key={i} className={`letter-box${revealed ? ' revealed' : ''}`}>
              {guessed.has(letter) || lost ? letter : ''}
            </span>
          )
        })}
      </div>

      <div className="keyboard">
        {KEYBOARD_ROWS.map((row, ri) => (
          <div key={ri} className="keyboard-row">
            {row.map(letter => {
              const isGuessed = guessed.has(letter)
              const isWrong   = isGuessed && !word.includes(letter)
              const isCorrect = isGuessed && word.includes(letter)
              return (
                <button
                  key={letter}
                  className={`key${isWrong ? ' key-wrong' : ''}${isCorrect ? ' key-correct' : ''}`}
                  onClick={() => guess(letter)}
                  disabled={isGuessed || gameOver}
                >
                  {letter}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      <button className="reset-btn" onClick={handleReset}>New Game</button>
    </div>
  )
}
