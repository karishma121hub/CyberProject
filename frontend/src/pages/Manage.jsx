
import React, { useEffect, useState } from "react";
import api from "../api";
import Layout from "../components/Layout";

function Manage({ user }) {
    const [products, setProducts] = useState([]);
    const [form, setForm] = useState({
        name: "",
        category: "",
        price: "",
        stock: "",
        imageUrl: ""
    });
    const [editId, setEditId] = useState(null);
    const [message, setMessage] = useState("");

    async function loadProducts() {
        try {
            const res = await api.get("/products");
            setProducts(res.data.items || []);
        } catch (err) {
            setMessage(err.response?.data?.message || "Unable to load products.");
        }
    }

    useEffect(() => {
        loadProducts();
    }, []);

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function resetForm() {
        setForm({ name: "", category: "", price: "", stock: "", imageUrl: "" });
        setEditId(null);
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            if (editId) {
                await api.put(`/products/${editId}`, form);
                setMessage("Product updated successfully.");
            } else {
                await api.post("/products", form);
                setMessage("Product added successfully.");
            }

            resetForm();
            loadProducts();
        } catch (err) {
            setMessage(err.response?.data?.message || "Something went wrong.");
        }
    }

    function editProduct(product) {
        setForm({
            name: product.name,
            category: product.category,
            price: product.price,
            stock: product.stock,
            imageUrl: product.imageUrl || ""
        });
        setEditId(product.productId);
    }

    async function deleteProduct(id) {
        if (!window.confirm("Are you sure you want to delete this product?")) return;

        try {
            await api.delete(`/products/${id}`);
            setMessage("Product deleted successfully.");
            loadProducts();
        } catch (err) {
            setMessage(err.response?.data?.message || "Unable to delete product.");
        }
    }

    return (
        <Layout user={user}>
            <main className="content">
                <div className="heading">
                    <div>
                        <p className="eyebrow">PRODUCT MANAGEMENT</p>
                        <h1>Manage Products</h1>
                        <p className="muted">Add, update or remove grocery products.</p>
                    </div>
                </div>

                {message && (
                    <div className="notice">
                        {message}
                        <button className="text-btn" onClick={() => setMessage("")}>×</button>
                    </div>
                )}

                <form className="manage-form" onSubmit={handleSubmit}>
                    <h2>{editId ? "Edit Product" : "Add New Product"}</h2>

                    <input name="name" placeholder="Product name" value={form.name}
                        onChange={handleChange} required />

                    <input name="category" placeholder="Category" value={form.category}
                        onChange={handleChange} required />

                    <input name="price" type="number" placeholder="Price" value={form.price}
                        onChange={handleChange} min="0" required />

                    <input name="stock" type="number" placeholder="Stock quantity" value={form.stock}
                        onChange={handleChange} min="0" required />

                    <input name="imageUrl" placeholder="Image URL (optional)" value={form.imageUrl}
                        onChange={handleChange} />

                    <div className="form-actions">
                        <button type="submit">{editId ? "Update Product" : "Add Product"}</button>
                        {editId && (
                            <button type="button" className="outline" onClick={resetForm}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <section className="orders">
                    <h2>Available Products ({products.length})</h2>

                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {products.map((product) => (
                                    <tr key={product.productId}>
                                        <td>{product.name}</td>
                                        <td>{product.category}</td>
                                        <td>₹{Number(product.price).toFixed(0)}</td>
                                        <td>{product.stock}</td>
                                        <td className="actions">
                                            <button className="small" onClick={() => editProduct(product)}>
                                                Edit
                                            </button>
                                            <button className="small outline"
                                                onClick={() => deleteProduct(product.productId)}>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </Layout>
    );
}

export default Manage;
