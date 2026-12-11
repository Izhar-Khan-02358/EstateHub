import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "./Auth.css";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [activeRole, setActiveRole] = useState("buyer");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleRoleSwitch = (role) => {
        setActiveRole(role);
        setError("");
    };

    const fillDemoCredentials = () => {
        if (activeRole === "buyer") {
            setEmail("buyer@estatehub.com");
            setPassword("Buyer@123");
        } else {
            setEmail("seller@estatehub.com");
            setPassword("Seller@123");
        }
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please enter both email and password.");
            return;
        }

        try {
            setSubmitting(true);
            const loggedInUser = await login({
                email: email.trim(),
                password,
                role: activeRole
            });
            const redirectTo =
                location.state?.from?.pathname ||
                (loggedInUser.role === "seller" ? "/seller/dashboard" : "/buyer/dashboard");
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <span className="auth-badge">Secure Sign In</span>
                <h1>Welcome back</h1>
                <p className="auth-subtitle">
                    Choose your account type to access your EstateHub workspace.
                </p>

                <div className="role-tabs" role="tablist" aria-label="Login type">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeRole === "buyer"}
                        className={`role-tab ${activeRole === "buyer" ? "active" : ""}`}
                        onClick={() => handleRoleSwitch("buyer")}
                    >
                        Buyer Login
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeRole === "seller"}
                        className={`role-tab ${activeRole === "seller" ? "active" : ""}`}
                        onClick={() => handleRoleSwitch("seller")}
                    >
                        Seller Login
                    </button>
                </div>

                <div className="auth-role-hint">
                    {activeRole === "buyer"
                        ? "Sign in as a Buyer to save favourite properties, contact sellers, and track enquiries."
                        : "Sign in as a Seller to publish listings, edit property details, and respond to buyer enquiries."}
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="login-email">Email</label>
                        <input
                            id="login-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={activeRole === "buyer" ? "buyer@estatehub.com" : "seller@estatehub.com"}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="login-password">Password</label>
                        <input
                            id="login-password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button className="auth-submit" type="submit" disabled={submitting}>
                        {submitting
                            ? "Signing in..."
                            : `Login as ${activeRole === "buyer" ? "Buyer" : "Seller"}`}
                    </button>
                </form>

                <div className="demo-box">
                    <span>Want to preview right away?</span>
                    <button type="button" className="demo-btn" onClick={fillDemoCredentials}>
                        Use Demo {activeRole === "buyer" ? "Buyer" : "Seller"}
                    </button>
                </div>

                <p className="auth-footer">
                    Don&apos;t have an account? <Link to="/register">Create one</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;
