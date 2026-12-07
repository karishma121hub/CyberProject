
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import Layout from "../components/Layout";

function money(price) {
    return "₹" + Number(price || 0).toFixed(0);
}

function Dashboard({ user }) {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [page, setPage] = useState(1);
    const [cart, setCart] = useState({});
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function loadData() {
        try {
            const p = await api.get("/products");
            const o = await api.get("/orders");
            setProducts(p.data.items || []);
            setOrders(o.data.items || []);
            return o.data.items || [];
        } catch (err) {
            setMessage(err.response?.data?.message || "Unable to load data.");
            return [];
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    const filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) &&
        (category === "All" || p.category === category)
    );

    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / 10));
    const displayedProducts = filteredProducts.slice((page - 1) * 10, page * 10);

    function addToCart(product) {
        const qty = cart[product.productId] || 0;
        if (qty < product.stock) {
            setCart({ ...cart, [product.productId]: qty + 1 });
        }
    }

    function removeFromCart(product) {
        const qty = cart[product.productId] || 0;
        setCart({ ...cart, [product.productId]: Math.max(0, qty - 1) });
    }

    async function placeOrder() {
        const items = Object.entries(cart)
            .filter(([id, qty]) => qty > 0)
            .map(([productId, quantity]) => ({ productId, quantity }));

        if (!items.length) {
            setMessage("Please add products to your cart.");
            return;
        }

        const confirmationItems = items.map((item) => {
            const product = products.find(
                (p) => p.productId === item.productId
            );

            return {
                productId: item.productId,
                name: product?.name || "Grocery item",
                price: Number(product?.price || 0),
                quantity: item.quantity
            };
        });

        const total = confirmationItems.reduce(
            (sum, item) => sum + item.price * item.quantity, 0
        );

        setLoading(true);

        try {
            const response = await api.post("/orders", { items });

            const refreshedOrders = await loadData();

            const returnedOrder =
                response.data?.order ||
                response.data?.item ||
                response.data;

            const order = {
                orderId:
                    returnedOrder?.orderId ||
                    refreshedOrders[0]?.orderId ||
                    "Order confirmed",
                items: confirmationItems,
                total,
                status: "Placed"
            };

            setCart({});

            navigate("/order-success", {
                state: { order }
            });

        } catch (err) {
            setMessage(err.response?.data?.message || "Order failed.");
        } finally {
            setLoading(false);
        }
    }

    async function updateStatus(order, status) {
        try {
            await api.patch(`/orders/${order.orderId}/status`, { status });
            setMessage("Order status updated.");
            await loadData();
        } catch (err) {
            setMessage(err.response?.data?.message || "Unable to update order.");
        }
    }

    async function assignRider(order) {
        const riderEmail = prompt("Enter registered rider email:");
        if (!riderEmail) return;

        try {
            await api.patch(`/orders/${order.orderId}/rider`, {
                riderId: riderEmail
            });
            setMessage("Rider assigned successfully.");
            await loadData();
        } catch (err) {
            setMessage(err.response?.data?.message || "Rider assignment failed.");
        }
    }

    async function cancelOrder(order) {
        try {
            await api.patch(`/orders/${order.orderId}/cancel`, {});
            setMessage("Order cancelled successfully.");
            await loadData();
        } catch (err) {
            setMessage(err.response?.data?.message || "Unable to cancel order.");
        }
    }

    async function uploadProof(file) {
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            setMessage("File size must be below 2 MB.");
            return;
        }

        if (!["application/pdf", "image/jpeg"].includes(file.type)) {
            setMessage("Only PDF and JPG files are allowed.");
            return;
        }

        try {
            const response = await api.post("/upload-url", {
                fileName: file.name,
                contentType: file.type,
                size: file.size
            });

            const result = await fetch(response.data.url, {
                method: "PUT",
                headers: { "Content-Type": file.type },
                body: file
            });

            if (!result.ok) throw new Error("S3 upload failed.");
            setMessage("ID proof uploaded successfully.");
        } catch (err) {
            setMessage(err.response?.data?.message || err.message || "Upload failed.");
        }
    }

    return (
        <Layout user={user}>
            <main className="content">
                <div className="heading">
                    <div>
                        <p className="eyebrow">GROCERY DELIVERY</p>
                        <h1>Hello, {user.name} 👋</h1>
                        <p className="muted">What would you like to order today?</p>
                    </div>
                    <div className="pill">{user.role.toUpperCase()} ACCOUNT</div>
                </div>

                {message && (
                    <div className="notice">
                        {message}
                        <button className="text-btn" onClick={() => setMessage("")}>×</button>
                    </div>
                )}

                {user.role === "customer" && (
                    <>
                        <div className="upload-box">
                            <div>
                                <b>Upload ID proof</b>
                                <p className="muted">PDF or JPG · Maximum 2 MB</p>
                            </div>
                            <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg"
                                onChange={(e) => uploadProof(e.target.files[0])}
                            />
                        </div>

                        <div className="toolbar">
                            <input
                                type="text"
                                placeholder="Search groceries..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                            />

                            <select
                                value={category}
                                onChange={(e) => {
                                    setCategory(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <option value="All">All</option>
                                {[...new Set(products.map((p) => p.category))]
                                    .filter(Boolean)
                                    .map((item) => (
                                        <option key={item} value={item}>{item}</option>
                                    ))}
                            </select>
                        </div>

                        <div className="product-grid">
                            {displayedProducts.map((product) => (
                                <article className="product" key={product.productId}>
                                    <div className="product-emoji">
                                        {product.imageUrl
                                            ? <img src={product.imageUrl} alt={product.name} />
                                            : "🥬"}
                                    </div>

                                    <span className="category">{product.category}</span>
                                    <h3>{product.name}</h3>

                                    <p className="muted">
                                        {product.stock > 0
                                            ? `${product.stock} available`
                                            : "Out of Stock"}
                                    </p>

                                    <div className="product-bottom">
                                        <b>{money(product.price)}</b>
                                        <button
                                            className="add-btn"
                                            disabled={product.stock < 1}
                                            onClick={() => addToCart(product)}
                                        >
                                            Add +
                                        </button>
                                    </div>

                                    {cart[product.productId] > 0 && (
                                        <div className="qty">
                                            <button onClick={() => removeFromCart(product)}>−</button>
                                            {cart[product.productId]}
                                            <button
                                                disabled={cart[product.productId] >= product.stock}
                                                onClick={() => addToCart(product)}
                                            >
                                                +
                                            </button>
                                        </div>
                                    )}
                                </article>
                            ))}
                        </div>

                        <div className="pagination">
                            <button
                                className="outline small"
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                            >
                                Previous
                            </button>

                            <span>Page {page} of {totalPages}</span>

                            <button
                                className="outline small"
                                disabled={page === totalPages}
                                onClick={() => setPage(page + 1)}
                            >
                                Next
                            </button>
                        </div>

                        <div className="cart-bar">
                            <div>
                                <b>Your cart</b>
                                <p className="muted">
                                    {Object.values(cart).reduce((sum, qty) => sum + qty, 0)}
                                    {" "}item(s) selected
                                </p>
                            </div>

                            <button disabled={loading} onClick={placeOrder}>
                                {loading ? "Placing..." : "Place order"}
                            </button>
                        </div>
                    </>
                )}

                <section className="orders">
                    <h2>{user.role === "customer" ? "My orders" : "Manage orders"}</h2>

                    {orders.length === 0 ? (
                        <p className="muted">No orders found yet.</p>
                    ) : (
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Items</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                        <th>Rider</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {orders.map((order) => (
                                        <tr key={order.orderId}>
                                            <td>{order.orderId.slice(0, 8)}</td>
                                            <td>
                                                {order.items?.map((item) =>
                                                    `${item.name} × ${item.quantity}`
                                                ).join(", ")}
                                            </td>
                                            <td>{money(order.total)}</td>
                                            <td><span className="status">{order.status}</span></td>
                                            <td>{order.riderId || "Not assigned"}</td>

                                            <td className="actions">
                                                {user.role === "store" && order.status === "Placed" && (
                                                    <button className="small"
                                                        onClick={() => updateStatus(order, "Accepted")}>
                                                        Accept
                                                    </button>
                                                )}

                                                {user.role === "store" && order.status === "Accepted" && (
                                                    <button className="small"
                                                        onClick={() => updateStatus(order, "Picked")}>
                                                        Picked
                                                    </button>
                                                )}

                                                {user.role === "store" && order.status === "Picked" && (
                                                    <button className="small"
                                                        onClick={() => updateStatus(order, "Out for Delivery")}>
                                                        Out for delivery
                                                    </button>
                                                )}

                                                {user.role === "rider" && order.status === "Out for Delivery" && (
                                                    <button className="small"
                                                        onClick={() => updateStatus(order, "Delivered")}>
                                                        Delivered
                                                    </button>
                                                )}

                                                {user.role === "store" && order.status === "Accepted" && !order.riderId && (
                                                    <button className="small outline"
                                                        onClick={() => assignRider(order)}>
                                                        Assign rider
                                                    </button>
                                                )}

                                                {user.role === "customer" && ["Placed", "Accepted"].includes(order.status) && (
                                                    <button className="small outline"
                                                        onClick={() => cancelOrder(order)}>
                                                        Cancel
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </Layout>
    );
}

export default Dashboard;
