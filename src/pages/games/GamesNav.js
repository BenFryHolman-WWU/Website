import { useNavigate, useLocation } from 'react-router-dom'
import './games.css'

const GAMES = [
  { path: '/games/tictactoe',   label: 'Tic-Tac-Toe',  modes: ['2p'] },
  { path: '/games/connect4',    label: 'Connect-4',     modes: ['2p'] },
  { path: '/games/hangman',     label: 'Hangman',       modes: ['1p'] },
  { path: '/games/minesweeper', label: 'Minesweeper',   modes: ['1p'] },
  { path: '/games/snake',       label: 'Snake',         modes: ['1p'] },
]

export default function GamesNav({ mode, setMode }) {
  const navigate     = useNavigate()
  const { pathname } = useLocation()

  function handleModeChange(m) {
    setMode(m)
    const current = GAMES.find(g => g.path === pathname)
    if (current && !current.modes.includes(m)) {
      const compatible = GAMES.find(g => g.modes.includes(m))
      if (compatible) navigate(compatible.path)
    }
  }

  function handleDropdownChange(e) {
    navigate(e.target.value)
  }

  const currentGame = GAMES.find(g => g.path === pathname)

  return (
    <nav className="main-nav">
      {/* Left cluster: back + mode toggles */}
      <div className="nav-left">
        <a href="/projects" className="nav-back-link">← Portfolio</a>
        <div className="nav-divider" />
        <button
          className={`player-btn${mode === '1p' ? ' active' : ''}`}
          onClick={() => handleModeChange('1p')}
        >1P</button>
        <button
          className={`player-btn${mode === '2p' ? ' active' : ''}`}
          onClick={() => handleModeChange('2p')}
        >2P</button>
      </div>

      {/* Desktop: individual game buttons */}
      <div className="nav-games-desktop">
        <div className="nav-divider" />
        {GAMES.map(g => {
          const disabled = !g.modes.includes(mode)
          return (
            <button
              key={g.path}
              className={`nav-btn${pathname === g.path ? ' nav-active' : ''}`}
              onClick={() => navigate(g.path)}
              disabled={disabled}
            >
              {g.label}
            </button>
          )
        })}
      </div>

      {/* Mobile: dropdown */}
      <select
        className="nav-game-select"
        value={currentGame?.path ?? ''}
        onChange={handleDropdownChange}
      >
        {GAMES.map(g => (
          <option key={g.path} value={g.path} disabled={!g.modes.includes(mode)}>
            {g.label}
          </option>
        ))}
      </select>
    </nav>
  )
}
