import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import BrandLogo from "./BrandLogo";
import "./Navbar.css";

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setMenuOpen(false);
        navigate("/login");
    };

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="navbar-wrapper">
            <nav className="navbar container">
                <Link to="/" className="navbar-brand" onClick={closeMenu}>
                    <BrandLogo size={36} />
                    <span>Estate<strong className="brand-accent">Hub</strong></span>
                </Link>

                <button
                    type="button"
                    className="navbar-toggle"
                    aria-label="Toggle navigation menu"
                    onClick={() => setMenuOpen((prev) => !prev)}
                >
                    {menuOpen ? "✕" : "☰"}
                </button>

                <div className={`navbar-links ${menuOpen ? "open" : ""}`}>
                    <NavLink to="/" end onClick={closeMenu}>
                        Home
                    </NavLink>
                    <NavLink to="/properties" onClick={closeMenu}>
                        Properties
                    </NavLink>

                    {user ? (
                        <>
                            <NavLink
                                to={user.role === "seller" ? "/seller/dashboard" : "/buyer/dashboard"}
                                onClick={closeMenu}
                            >
                                {user.role === "seller" ? "Seller Dashboard" : "Buyer Dashboard"}
                            </NavLink>
                            <span className="navbar-user">
                                {user.name} <small>({user.role})</small>
                            </span>
                            <button type="button" className="navbar-logout" onClick={handleLogout}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <div className="navbar-auth-actions">
                            <Link to="/login" className="nav-login-btn" onClick={closeMenu}>
                                Login
                            </Link>
                            <Link to="/register" className="nav-register-btn" onClick={closeMenu}>
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>
            </nav>
        </header>
    );
}

export default Navbar;
