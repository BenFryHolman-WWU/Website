import { Link } from 'react-router-dom';
import './WheelInstructions.css';

export default function WheelInstructions() {
  return (
    <main className="page">
      <Link to="/projects" className="wheel-back">← Back to Projects</Link>

      <h1 className="page-title">How to Run the Prize Wheel</h1>
      <p className="page-subtitle">
        The prize wheel is a Java desktop app. Follow the steps below for your operating system.
      </p>

      <div className="wheel-dl-row">
        <a href="/SpinningWheel_1080.jar" download className="btn btn-primary">
          Download Prize Wheel (.jar)
        </a>
      </div>

      <div className="wheel-instructions">
        {/* Windows */}
        <div className="wheel-block">
          <h2 className="wheel-block-title">Windows</h2>
          <ol className="wheel-steps">
            <li>
              Make sure <a href="https://www.java.com/en/download/" target="_blank" rel="noopener noreferrer">Java</a> is
              installed (Java 8 or later). Check by opening <strong>Command Prompt</strong> and running:
              <pre>java -version</pre>
            </li>
            <li>
              Double-click <code>SpinningWheel_1080.jar</code> to launch — or right-click and choose
              <strong> Open with → Java(TM) Platform SE Binary</strong>.
            </li>
            <li>
              If double-click doesn't work, open <strong>Command Prompt</strong> in the download folder and run:
              <pre>java -jar SpinningWheel_1080.jar</pre>
            </li>
          </ol>
        </div>

        {/* macOS */}
        <div className="wheel-block">
          <h2 className="wheel-block-title">macOS</h2>
          <ol className="wheel-steps">
            <li>
              Open <strong>Terminal</strong> and check if Java is installed:
              <pre>java -version</pre>
              If not found, install it from{' '}
              <a href="https://www.java.com/en/download/" target="_blank" rel="noopener noreferrer">java.com</a> or
              with Homebrew:
              <pre>brew install openjdk</pre>
            </li>
            <li>
              In Terminal, navigate to your Downloads folder and run:
              <pre>java -jar SpinningWheel_1080.jar</pre>
            </li>
          </ol>
        </div>

        {/* Linux */}
        <div className="wheel-block">
          <h2 className="wheel-block-title">Linux</h2>
          <ol className="wheel-steps">
            <li>
              Install Java via your package manager if needed:
              <pre>sudo apt install default-jre</pre>
              or
              <pre>sudo dnf install java-latest-openjdk</pre>
            </li>
            <li>
              Navigate to the download folder in a terminal and run:
              <pre>java -jar SpinningWheel_1080.jar</pre>
            </li>
          </ol>
        </div>
      </div>

      <div className="wheel-note">
        <strong>Note:</strong> Press <kbd>Esc</kbd> to close the application. The window opens at 1440×900 —
        if it appears off-screen, try moving it with your taskbar or window manager.
      </div>
    </main>
  );
}
