
import React, { useState } from "react";
import api from "../api";

function Login({ onLogin }) {
    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = mode === "login"
                ? await api.post("/login", { email, password })
                : await api.post("/register", { name, email, password });

            localStorage.setItem("qk_token", response.data.token);
            onLogin(response.data.user);
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    function changeMode() {
        setMode(mode === "login" ? "register" : "login");
        setError("");
    }

    return (
        <main className="login-wrap">
            <section className="login-card">
                <div className="brand big">🛒 QuickKart</div>
                <p className="muted">Fresh groceries, delivered quickly.</p>

                <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>

                <form onSubmit={handleSubmit}>
                    {mode === "register" && (
                        <label>
                            Your name
                            <input type="text" required value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name" />
                        </label>
                    )}

                    <label>
                        Email
                        <input type="email" required value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com" />
                    </label>

                    <label>
                        Password
                        <input type="password" required minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="At least 6 characters" />
                    </label>

                    {error && <p className="error">{error}</p>}

                    <button disabled={loading}>
                        {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
                    </button>
                </form>

                <p className="switch">
                    {mode === "login" ? "New to QuickKart?" : "Already registered?"}
                    {" "}
                    <button type="button" className="text-btn" onClick={changeMode}>
                        {mode === "login" ? "Create account" : "Login"}
                    </button>
                </p>

                <small className="muted">
                    New accounts are customer accounts. Store, admin and rider roles
                    are assigned by the administrator.
                </small>
            </section>
        </main>
    );
}

export default Login;
