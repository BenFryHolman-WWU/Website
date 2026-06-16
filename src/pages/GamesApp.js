import { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import GamesNav from './games/GamesNav';
import TicTacToe from './games/TicTacToe';
import Hangman from './games/Hangman';
import Minesweeper from './games/Minesweeper';
import Snake from './games/Snake';
import Connect4 from './games/Connect4';

export default function GamesApp() {
  const [mode, setMode] = useState('2p');
  const location = useLocation();

  return (
    <div style={{ background: '#fff', minHeight: '100vh' }}>
      <GamesNav mode={mode} setMode={setMode} />
      <Routes key={location.pathname}>
        <Route index element={<Navigate to="/games/tictactoe" replace />} />
        <Route path="tictactoe"   element={<TicTacToe />} />
        <Route path="connect4"    element={<Connect4 />} />
        <Route path="hangman"     element={<Hangman />} />
        <Route path="minesweeper" element={<Minesweeper />} />
        <Route path="snake"       element={<Snake />} />
      </Routes>
    </div>
  );
}
