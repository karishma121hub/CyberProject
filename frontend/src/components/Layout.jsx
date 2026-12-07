
import React from "react";
import { Link } from "react-router-dom";

function Layout({ user, children }) {

    function handleLogout() {
        localStorage.clear();
        window.location.href = "/";
    }

    return (
        <div className="app">

            <header>

                <Link to="/dashboard" className="brand">
                    🛒 QuickKart
                </Link>

                <nav>

                    <Link to="/dashboard">
                        Dashboard
                    </Link>

                    {(user.role === "admin" || user.role === "store") && (
                        <Link to="/manage">
                            Add / Edit
                        </Link>
                    )}

                    <span className="user">
                        {user.name} · {user.role}
                    </span>

                    <button
                        className="outline small"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </nav>

            </header>

            {children}

            <footer>
                QuickKart · Simple grocery ordering demo
            </footer>

        </div>
    );
}

export default Layout;
