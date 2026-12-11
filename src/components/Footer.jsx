import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";
import "./Footer.css";

function Footer() {
    return (
        <footer className="site-footer">
            <div className="container footer-grid">
                <div className="footer-brand">
                    <div className="footer-logo">
                        <BrandLogo size={32} />
                        <span>Estate<strong style={{ color: "var(--gold)" }}>Hub</strong></span>
                    </div>
                    <p>
                        A trusted real estate marketplace connecting verified property
                        sellers with homebuyers and investors across India.
                    </p>
                </div>

                <div className="footer-col">
                    <h4>Explore</h4>
                    <Link to="/">Home</Link>
                    <Link to="/properties">All Properties</Link>
                    <Link to="/login">Buyer &amp; Seller Login</Link>
                    <Link to="/register">Create Account</Link>
                </div>

                <div className="footer-col">
                    <h4>Property Types</h4>
                    <Link to="/properties?type=House">Independent Houses</Link>
                    <Link to="/properties?type=Flat">Modern Apartments</Link>
                    <Link to="/properties?type=Land">Residential Plots</Link>
                </div>

                <div className="footer-col">
                    <h4>Platform</h4>
                    <p>Verified Seller Listings</p>
                    <p>Direct Buyer Enquiries</p>
                    <p>support@estatehub.in</p>
                </div>
            </div>

            <div className="footer-bottom">
                <div className="container footer-bottom-inner">
                    <span>&copy; {new Date().getFullYear()} EstateHub. All rights reserved.</span>
                    <span>Built with MongoDB, Express, React &amp; Node.js</span>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
