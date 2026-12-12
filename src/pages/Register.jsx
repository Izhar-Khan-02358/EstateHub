import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "./Auth.css";

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [role, setRole] = useState("buyer");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!name.trim() || !email.trim() || !password) {
            setError("All fields are required.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        try {
            setSubmitting(true);
            const newUser = await register({
                name: name.trim(),
                email: email.trim(),
                password,
                phone: phone.trim(),
                role
            });
            navigate(newUser.role === "seller" ? "/seller/dashboard" : "/buyer/dashboard", {
                replace: true
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <span className="auth-badge">Join EstateHub</span>
                <h1>Create an account</h1>
                <p className="auth-subtitle">Select whether you are buying or listing properties.</p>

                <div className="role-tabs" role="tablist" aria-label="Account role">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={role === "buyer"}
                        className={`role-tab ${role === "buyer" ? "active" : ""}`}
                        onClick={() => setRole("buyer")}
                    >
                        I&apos;m a Buyer
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={role === "seller"}
                        className={`role-tab ${role === "seller" ? "active" : ""}`}
                        onClick={() => setRole("seller")}
                    >
                        I&apos;m a Seller
                    </button>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="register-name">Full Name</label>
                        <input
                            id="register-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="register-email">Email</label>
                        <input
                            id="register-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="register-password">Password</label>
                        <input
                            id="register-password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="At least 6 characters"
                            minLength={6}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="register-phone">
                            Phone Number {role === "seller" ? "(shown on your listings)" : "(optional)"}
                        </label>
                        <input
                            id="register-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                        />
                    </div>

                    <button className="auth-submit" type="submit" disabled={submitting}>
                        {submitting
                            ? "Creating account..."
                            : `Register as ${role === "buyer" ? "Buyer" : "Seller"}`}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
