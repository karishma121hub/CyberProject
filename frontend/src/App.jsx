
import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import api from "./api";

import Login from "./components/Login";
import Dashboard from "./pages/Dashboard";
import Manage from "./pages/Manage";
import OrderSuccess from "./pages/OrderSuccess";

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("qk_token");

        if (!token) {
            setLoading(false);
            return;
        }

        api.get("/me")
            .then((res) => setUser(res.data.user))
            .catch(() => localStorage.removeItem("qk_token"))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <p className="loading">Loading QuickKart...</p>;
    }

    return (
        <Routes>
            <Route path="/" element={
                user ? <Navigate to="/dashboard" /> : <Login onLogin={setUser} />
            } />

            <Route path="/dashboard" element={
                user ? <Dashboard user={user} /> : <Navigate to="/" />
            } />

            <Route path="/order-success" element={
                user ? <OrderSuccess user={user} /> : <Navigate to="/" />
            } />

            <Route path="/manage" element={
                user && ["admin", "store"].includes(user.role)
                    ? <Manage user={user} />
                    : <Navigate to="/" />
            } />

            <Route path="*" element={
                <Navigate to={user ? "/dashboard" : "/"} />
            } />
        </Routes>
    );
}

export default App;
