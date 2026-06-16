import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

// Drop photos into src/photos/ — they appear here automatically.
const photoCtx = require.context('../photos', false, /\.(png|jpe?g|webp|gif)$/i);
const PHOTOS = photoCtx.keys().map(key => ({
  src: photoCtx(key),
  alt: key.replace(/^\.\//, '').replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
}));

const AUTOPLAY_MS = 4000;

function GitHubIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  );
}

function ChevronLeft() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"/>
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6"/>
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <circle cx="8.5" cy="8.5" r="1.5"/>
      <polyline points="21 15 16 10 5 21"/>
    </svg>
  );
}

function CarouselSlide({ photo, isActive }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`carousel-slide${isActive ? ' active' : ''}`}>
      <div className={`carousel-img-wrap${loaded ? ' loaded' : ''}`}>
        <img
          src={photo.src}
          alt={photo.alt}
          draggable="false"
          onLoad={() => setLoaded(true)}
        />
      </div>
    </div>
  );
}

function Carousel({ photos }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = photos.length;
  const timerRef = useRef(null);

  const goTo = useCallback((i) => {
    setIndex((i + count) % count);
  }, [count]);

  const prev = () => goTo(index - 1);
  const next = useCallback(() => goTo(index + 1), [index, goTo]);

  // Auto-advance
  useEffect(() => {
    if (count < 2 || paused) return;
    timerRef.current = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(timerRef.current);
  }, [index, paused, count, next]);

  if (count === 0) {
    return (
      <div className="carousel">
        <div className="carousel-placeholder">
          <ImageIcon />
          <span>Add photos to the PHOTOS array in Home.js</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {photos.map((photo, i) => (
        <CarouselSlide key={i} photo={photo} isActive={i === index} />
      ))}

      {count > 1 && (
        <>
          <button className="carousel-btn prev" onClick={prev} aria-label="Previous photo">
            <ChevronLeft />
          </button>
          <button className="carousel-btn next" onClick={next} aria-label="Next photo">
            <ChevronRight />
          </button>
          <div className="carousel-counter">{index + 1} / {count}</div>
        </>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-text">
            <h1>Hi, I'm Ben Fry-Holman</h1>

            <div className="hero-social">
              <a href="https://github.com/BenFryHolman-WWU" target="_blank" rel="noopener noreferrer">
                <GitHubIcon /> GitHub
              </a>
              <a href="https://www.linkedin.com/in/ben-fry-holman/" target="_blank" rel="noopener noreferrer">
                <LinkedInIcon /> LinkedIn
              </a>
            </div>

            <div className="hero-cta">
              <Link to="/projects" className="btn btn-primary">View Projects</Link>
              <Link to="/games" className="btn btn-white">Play Games</Link>
              <Link to="/contact" className="btn btn-white">
                Get in Touch
              </Link>
            </div>
          </div>

          <Carousel photos={PHOTOS} />
        </div>
      </section>

      {/* White content area */}
      <div className="home-content">
        {/* About */}
        <section className="home-about">
          <div>
            <h2>About Me</h2>
            <p>
              I'm a CS student at Western Washington University. When I'm not coding
              I'm playing basketball, watching sports, or catching a movie. I'm
              interested in algorithms, robotics, and data visualization.
            </p>
          </div>
          <div>
            <h2>What I Do</h2>
            <p>
              I write code mostly in Python and work at the WWU Student Business
              Office helping students. Outside of class I like to work on fun
              projects.
            </p>
          </div>
        </section>

        {/* Quick nav cards */}
        <section className="home-sections">
          <div className="home-sections-inner">
            <h2>Explore</h2>
            <div className="home-cards-grid">
              <Link to="/projects" className="home-card">
                <h3>Projects</h3>
                <p>Stuff I've built.</p>
              </Link>
              <Link to="/blog" className="home-card">
                <h3>Blog</h3>
                <p>Sports, software, and whatever else is on my mind.</p>
              </Link>
              <Link to="/resume" className="home-card">
                <h3>Resume</h3>
                <p>My experience and skills.</p>
              </Link>
              <Link to="/contact" className="home-card">
                <h3>Contact</h3>
                <p>Get in touch with me.</p>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
