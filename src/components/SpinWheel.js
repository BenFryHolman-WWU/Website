import { Link } from 'react-router-dom';
import './SpinWheel.css';

export default function SpinWheel() {
  return (
    <div className="spinwheel-download">
      <div className="spinwheel-buttons">
        <a href="/SpinningWheel_1080.jar" download className="btn btn-primary">
          Download Prize Wheel (.jar)
        </a>
        <Link to="/wheel-instructions" className="btn btn-outline">
          How to Run
        </Link>
      </div>
      <p className="spinwheel-note">
        Requires Java 8 or later. Press <kbd>Esc</kbd> to close the application.
      </p>
    </div>
  );
}
