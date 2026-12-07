import {Link} from "react-router-dom";
import "./Navbar.css";

function Navbar() {
    return (
    <nav>
      <h2>EstateHub</h2>

      <div>
        <Link to="/">Home</Link>
        <Link to="/properties">Properties</Link>
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>
      </div>
    </nav>
  );
}

export default Navbar;