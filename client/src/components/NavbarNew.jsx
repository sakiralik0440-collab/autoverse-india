import { Link } from "react-router-dom";
import { Search, Menu } from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          AUTO<span>VERSE</span>
          <small>INDIA</small>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/cars">Cars</Link>
          <Link to="/bikes">Bikes</Link>
          <Link to="/scooters">Scooters</Link>
          <Link to="/electric-vehicles">Electric Vehicles</Link>
          <Link to="/track-test-drive">Track Booking</Link>
        </div>

        <div className="nav-actions">
          <button className="nav-search" type="button" aria-label="Search">
            <Search size={19} />
          </button>

          <button className="nav-menu" type="button" aria-label="Menu">
            <Menu size={22} />
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
