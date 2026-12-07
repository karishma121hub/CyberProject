
const DEMO_MODE = false;

const sampleProducts = [
  { productId: "P101", name: "Fresh Apples", category: "Fruits", price: 120, stock: 20, imageUrl: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400" },
  { productId: "P102", name: "Bananas", category: "Fruits", price: 50, stock: 30, imageUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400" },
  { productId: "P103", name: "Milk", category: "Dairy", price: 60, stock: 25, imageUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400" },
  { productId: "P104", name: "Bread", category: "Bakery", price: 40, stock: 15, imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400" },
  { productId: "P105", name: "Eggs", category: "Dairy", price: 80, stock: 20, imageUrl: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=400" },
  { productId: "P106", name: "Tomatoes", category: "Vegetables", price: 35, stock: 25, imageUrl: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400" },
  { productId: "P107", name: "Potatoes", category: "Vegetables", price: 30, stock: 40, imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400" },
  { productId: "P108", name: "Rice", category: "Grains", price: 70, stock: 20, imageUrl: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400" },
  { productId: "P109", name: "Orange Juice", category: "Beverages", price: 90, stock: 12, imageUrl: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400" },
  { productId: "P110", name: "Butter", category: "Dairy", price: 55, stock: 10, imageUrl: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400" },
  { productId: "P111", name: "Onions", category: "Vegetables", price: 40, stock: 18, imageUrl: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400" },
  { productId: "P112", name: "Biscuits", category: "Snacks", price: 25, stock: 30, imageUrl: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400" }
];

const read = (key, fallback) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : fallback;
};

const save = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value));

function initialize() {
  if (!localStorage.getItem("qk_demo_products")) {
    save("qk_demo_products", sampleProducts);
  }
  if (!localStorage.getItem("qk_demo_orders")) {
    save("qk_demo_orders", []);
  }
  if (!localStorage.getItem("qk_demo_users")) {
    save("qk_demo_users", []);
  }
}

function fail(message) {
  const error = new Error(message);
  error.response = { data: { message } };
  throw error;
}

function result(data) {
  return { data };
}

async function demoRequest(method, url, body = {}) {
  initialize();

  const path = url.split("?")[0];
  const parts = path.split("/").filter(Boolean);
  const currentUser = read("qk_demo_current_user", null);

  if (method === "POST" && path === "/register") {
    const users = read("qk_demo_users", []);

    if (users.some(u => u.email === body.email)) {
      fail("Email already registered.");
    }

    const user = {
      name: body.name,
      email: body.email,
      password: body.password,
      role: "customer"
    };

    users.push(user);
    save("qk_demo_users", users);
    save("qk_demo_current_user", user);
    localStorage.setItem("qk_token", "demo-token");

    return result({ token: "demo-token", user });
  }

  if (method === "POST" && path === "/login") {
    const users = read("qk_demo_users", []);
    let user = users.find(
      u => u.email === body.email && u.password === body.password
    );

    if (
      body.email === "admin@quickkart.demo" &&
      body.password === "admin123"
    ) {
      user = {
        name: "QuickKart Admin",
        email: body.email,
        role: "admin"
      };
    }

    if (!user) fail("Invalid email or password.");

    save("qk_demo_current_user", user);
    localStorage.setItem("qk_token", "demo-token");

    return result({ token: "demo-token", user });
  }

  if (method === "GET" && path === "/me") {
    if (!currentUser) fail("Please login again.");
    return result({ user: currentUser });
  }

  if (!currentUser) fail("Please login first.");

  if (method === "GET" && path === "/products") {
    return result({ items: read("qk_demo_products", sampleProducts) });
  }

  if (method === "POST" && path === "/products") {
    if (!["admin", "store"].includes(currentUser.role)) {
      fail("Access denied.");
    }

    const products = read("qk_demo_products", []);
    const product = {
      ...body,
      productId: "P" + Date.now(),
      price: Number(body.price),
      stock: Number(body.stock)
    };

    products.push(product);
    save("qk_demo_products", products);
    return result({ message: "Product added.", product });
  }

  if (parts[0] === "products" && parts[1]) {
    const products = read("qk_demo_products", []);
    const index = products.findIndex(p => p.productId === parts[1]);

    if (index < 0) fail("Product not found.");

    if (!["admin", "store"].includes(currentUser.role)) {
      fail("Access denied.");
    }

    if (method === "PUT") {
      products[index] = {
        ...products[index],
        ...body,
        price: Number(body.price),
        stock: Number(body.stock)
      };
      save("qk_demo_products", products);
      return result({ message: "Product updated." });
    }

    if (method === "DELETE") {
      products.splice(index, 1);
      save("qk_demo_products", products);
      return result({ message: "Product deleted." });
    }
  }

  if (method === "GET" && path === "/orders") {
    const orders = read("qk_demo_orders", []);
    const visible = currentUser.role === "customer"
      ? orders.filter(o => o.customerEmail === currentUser.email)
      : orders;

    return result({ items: visible });
  }

  if (method === "POST" && path === "/orders") {
    const products = read("qk_demo_products", []);
    const orders = read("qk_demo_orders", []);
    const items = body.items || [];

    if (!items.length) fail("Your cart is empty.");

    const orderItems = [];

    for (const item of items) {
      const product = products.find(p => p.productId === item.productId);
      const quantity = Number(item.quantity);

      if (!product || quantity <= 0) fail("Invalid product or quantity.");
      if (product.stock < quantity) {
        fail(product.name + " is out of stock.");
      }

      orderItems.push({
        productId: product.productId,
        name: product.name,
        price: Number(product.price),
        quantity
      });
    }

    orderItems.forEach(item => {
      const product = products.find(p => p.productId === item.productId);
      product.stock -= item.quantity;
    });

    const order = {
      orderId: "ORD" + Date.now(),
      customerEmail: currentUser.email,
      items: orderItems,
      total: orderItems.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
      ),
      status: "Placed",
      createdAt: new Date().toISOString(),
      riderId: null
    };

    orders.push(order);
    save("qk_demo_products", products);
    save("qk_demo_orders", orders);

    return result({ message: "Order placed successfully.", order });
  }

  if (parts[0] === "orders" && parts[1]) {
    const orders = read("qk_demo_orders", []);
    const order = orders.find(o => o.orderId === parts[1]);

    if (!order) fail("Order not found.");

    if (method === "PATCH" && parts[2] === "status") {
      const flow = [
        "Placed",
        "Accepted",
        "Picked",
        "Out for Delivery",
        "Delivered"
      ];

      const next = flow[flow.indexOf(order.status) + 1];

      if (body.status !== next) {
        fail("Invalid status. Follow the correct order flow.");
      }

      order.status = body.status;
      save("qk_demo_orders", orders);
      return result({ message: "Order status updated.", order });
    }

    if (method === "PATCH" && parts[2] === "rider") {
      if (order.status !== "Accepted") {
        fail("Rider can only be assigned after acceptance.");
      }

      if (order.riderId) fail("A rider is already assigned.");

      order.riderId = body.riderId || body.email;
      save("qk_demo_orders", orders);
      return result({ message: "Rider assigned.", order });
    }

    if (method === "PATCH" && parts[2] === "cancel") {
      if (["Picked", "Out for Delivery", "Delivered"].includes(order.status)) {
        fail("Cannot cancel after Picked.");
      }

      order.status = "Cancelled";
      save("qk_demo_orders", orders);
      return result({ message: "Order cancelled.", order });
    }
  }

  if (method === "POST" && path === "/upload-url") {
    return result({ demo: true, message: "Demo upload validation passed." });
  }

  fail("This demo API route is not available.");
}

import axios from "axios";

const realApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://isy5y4g27k.execute-api.eu-north-1.amazonaws.com"
});

realApi.interceptors.request.use(config => {
  const token = localStorage.getItem("qk_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const api = {
  get: (url) => DEMO_MODE
    ? demoRequest("GET", url)
    : realApi.get(url),

  post: (url, data) => DEMO_MODE
    ? demoRequest("POST", url, data)
    : realApi.post(url, data),

  put: (url, data) => DEMO_MODE
    ? demoRequest("PUT", url, data)
    : realApi.put(url, data),

  patch: (url, data) => DEMO_MODE
    ? demoRequest("PATCH", url, data)
    : realApi.patch(url, data),

  delete: (url) => DEMO_MODE
    ? demoRequest("DELETE", url)
    : realApi.delete(url)
};

export default api;
