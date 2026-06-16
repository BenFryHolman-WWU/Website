import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Blog from './pages/Blog';
import Resume from './pages/Resume';
import Contact from './pages/Contact';
import WheelInstructions from './pages/WheelInstructions';
import GamesApp from './pages/GamesApp';

function PortfolioShell() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<div style={{ background: '#fff' }}><Projects /></div>} />
          <Route path="/blog" element={<div style={{ background: '#fff' }}><Blog /></div>} />
          <Route path="/resume" element={<div style={{ background: '#fff' }}><Resume /></div>} />
          <Route path="/contact" element={<div style={{ background: '#fff' }}><Contact /></div>} />
          <Route path="/wheel-instructions" element={<div style={{ background: '#fff' }}><WheelInstructions /></div>} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/games/*" element={<GamesApp />} />
        <Route path="*" element={<PortfolioShell />} />
      </Routes>
    </BrowserRouter>
  );
}
