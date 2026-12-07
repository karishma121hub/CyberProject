
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

function OrderSuccess({ user }) {
    const navigate = useNavigate();
    const location = useLocation();
    const order = location.state?.order;

    if (!order) {
        return (
            <Layout user={user}>
                <main className="content">
                    <h2>No order details found.</h2>
                    <button onClick={() => navigate("/dashboard")}>
                        Back to Dashboard
                    </button>
                </main>
            </Layout>
        );
    }

    return (
        <Layout user={user}>
            <main className="content confirmation-page">
                <div className="confirmation-card">
                    <div className="success-icon">✓</div>

                    <p className="eyebrow">QUICKKART ORDER</p>
                    <h1>Order Placed Successfully!</h1>
                    <p className="muted">
                        Thank you for shopping with QuickKart.
                        Your groceries are being prepared.
                    </p>

                    <div className="confirmation-details">
                        <div>
                            <span>Order ID</span>
                            <strong>{order.orderId}</strong>
                        </div>
                        <div>
                            <span>Order Status</span>
                            <strong className="status">{order.status}</strong>
                        </div>
                    </div>

                    <h3>Order Summary</h3>

                    <div className="confirmation-items">
                        {order.items.map((item, index) => (
                            <div className="confirmation-item" key={item.productId || index}>
                                <div>
                                    <strong>{item.name}</strong>
                                    <p className="muted">
                                        {item.quantity} × ₹{Number(item.price).toFixed(0)}
                                    </p>
                                </div>
                                <strong>
                                    ₹{(item.quantity * item.price).toFixed(0)}
                                </strong>
                            </div>
                        ))}
                    </div>

                    <div className="confirmation-total">
                        <span>Total Amount</span>
                        <strong>₹{Number(order.total).toFixed(0)}</strong>
                    </div>

                    <div className="confirmation-message">
                        <span>🚚</span>
                        <div>
                            <strong>Your order is being processed</strong>
                            <p className="muted">
                                Check your order status from your dashboard.
                            </p>
                        </div>
                    </div>

                    <div className="confirmation-actions">
                        <button onClick={() => navigate("/dashboard")}>
                            Continue Shopping
                        </button>
                        <button className="outline"
                            onClick={() => navigate("/dashboard")}>
                            View My Orders
                        </button>
                    </div>
                </div>
            </main>
        </Layout>
    );
}

export default OrderSuccess;
