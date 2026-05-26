import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Product, Order, OrderStatus } from "./src/types";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

// Middleware to parse requests
app.use(express.json());

// Helper to initialize and read DB
function readDatabase(): { products: Product[]; orders: Order[] } {
  const defaultProducts: Product[] = [
    {
      id: "prod-1",
      name: "Kopi Arabika Gayo (250g)",
      description: "Kopi Arabika kelas Specialty dari dataran tinggi Gayo, Aceh. Memiliki rasa fruity, bodi sedang, & keasaman bersih seimbang.",
      price: 85000,
      stock: 45,
      category: "Makanan & Minuman",
      image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop",
      createdAt: new Date().toISOString()
    },
    {
      id: "prod-2",
      name: "Batik Tulis Sutra Solo",
      description: "Kain Batik Tulis eksklusif berbahan sutera alam asli dari Solo. Memiliki motif Parang tradisional yang melambangkan kewibawaan.",
      price: 450000,
      stock: 12,
      category: "Pakaian & Tekstil",
      image: "https://images.unsplash.com/photo-1582142407894-ec85a1268a4e?q=80&w=600&auto=format&fit=crop",
      createdAt: new Date().toISOString()
    },
    {
      id: "prod-3",
      name: "Madu Hutan Sumbawa (500ml)",
      description: "Madu murni dari nektar bunga pohon liar di hutan Sumbawa. Diproses alami tanpa tambahan glukosa mau pun bahan kimia pengawet.",
      price: 125000,
      stock: 28,
      category: "Kesehatan",
      image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=600&auto=format&fit=crop",
      createdAt: new Date().toISOString()
    },
    {
      id: "prod-4",
      name: "Tas Anyaman Pandan Jogja",
      description: "Tas tangan estetik karya pengrajin lokal Bantul, Yogyakarta. Dibuat manual dari anyaman daun pandan kering yang ulet.",
      price: 90000,
      stock: 20,
      category: "Aksesoris",
      image: "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=600&auto=format&fit=crop",
      createdAt: new Date().toISOString()
    },
    {
      id: "prod-5",
      name: "Sambal Bajak Bu Susi (150g)",
      description: "Sambal bajak pedas mantap khas Jawa Timur dengan tambahan terasi Juwana premium yang harum gurih alami.",
      price: 25000,
      stock: 75,
      category: "Makanan & Minuman",
      image: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?q=80&w=600&auto=format&fit=crop",
      createdAt: new Date().toISOString()
    },
    {
      id: "prod-6",
      name: "Keripik Tempe Bandung Premium",
      description: "Keripik tempe tipis nan renyah bumbu rempah ketumbar bawang asli Priangan. Gurih pas tanpa MSG berlebih.",
      price: 20000,
      stock: 120,
      category: "Makanan & Minuman",
      image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?q=80&w=600&auto=format&fit=crop",
      createdAt: new Date().toISOString()
    }
  ];

  if (!fs.existsSync(DB_FILE)) {
    const freshDb = { products: defaultProducts, orders: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(freshDb, null, 2), "utf-8");
    return freshDb;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Gagal membaca database JSON, mereset...", err);
    const freshDb = { products: defaultProducts, orders: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(freshDb, null, 2), "utf-8");
    return freshDb;
  }
}

function writeDatabase(data: { products: Product[]; orders: Order[] }) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Gagal menulis ke database JSON", err);
  }
}

// ----------------------------------------------------
// API ROUTES SECTION
// ----------------------------------------------------

// 1. PRODUCTS API
app.get("/api/products", (req, res) => {
  const db = readDatabase();
  res.json(db.products);
});

app.post("/api/products", (req, res) => {
  const { name, description, price, stock, category, image } = req.body;
  if (!name || !price || stock === undefined || !category) {
    return res.status(400).json({ error: "Nama, harga, stok, dan kategori wajib diisi." });
  }

  const db = readDatabase();
  const newProduct: Product = {
    id: `prod-${Date.now()}`,
    name,
    description: description || "",
    price: Number(price),
    stock: Number(stock),
    category,
    image: image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
    createdAt: new Date().toISOString(),
  };

  db.products.push(newProduct);
  writeDatabase(db);
  res.status(201).json(newProduct);
});

app.put("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock, category, image } = req.body;

  const db = readDatabase();
  const productIdx = db.products.findIndex((p) => p.id === id);
  if (productIdx === -1) {
    return res.status(404).json({ error: "Produk tidak ditemukan." });
  }

  const current = db.products[productIdx];
  db.products[productIdx] = {
    ...current,
    name: name !== undefined ? name : current.name,
    description: description !== undefined ? description : current.description,
    price: price !== undefined ? Number(price) : current.price,
    stock: stock !== undefined ? Number(stock) : current.stock,
    category: category !== undefined ? category : current.category,
    image: image !== undefined ? image : current.image,
  };

  writeDatabase(db);
  res.json(db.products[productIdx]);
});

app.delete("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const db = readDatabase();
  const initialCount = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);

  if (db.products.length === initialCount) {
    return res.status(404).json({ error: "Produk tidak ditemukan." });
  }

  writeDatabase(db);
  res.json({ message: "Produk berhasil dihapus." });
});

// 2. ORDERS API
app.get("/api/orders", (req, res) => {
  const db = readDatabase();
  res.json(db.orders);
});

app.get("/api/orders/:id", (req, res) => {
  const { id } = req.params;
  const db = readDatabase();
  const order = db.orders.find((o) => o.id === id);
  if (!order) {
    return res.status(404).json({ error: "Pesanan tidak ditemukan." });
  }
  res.json(order);
});

// Checkout order creation
app.post("/api/orders", (req, res) => {
  const { customerName, customerEmail, customerPhone, customerAddress, items, paymentMethod } = req.body;
  
  if (!customerName || !customerEmail || !customerPhone || !customerAddress || !items || !items.length || !paymentMethod) {
    return res.status(400).json({ error: "Informasi pelanggan, item belanja, dan metode pembayaran wajib diisi." });
  }

  const db = readDatabase();
  
  // Verify stock and calculate total
  let totalCalculated = 0;
  const orderItems = [];

  for (const cartItem of items) {
    const product = db.products.find((p) => p.id === cartItem.productId);
    if (!product) {
      return res.status(400).json({ error: `Produk dengan ID ${cartItem.productId} tidak valid.` });
    }
    if (product.stock < cartItem.quantity) {
      return res.status(400).json({ error: `Stok produk '${product.name}' tidak mencukupi (Tersedia: ${product.stock}, Diminta: ${cartItem.quantity}).` });
    }
    
    totalCalculated += product.price * cartItem.quantity;
    orderItems.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: cartItem.quantity,
      image: product.image,
    });
  }

  // Generate Payment Details for ID Gateway (Midtrans simulation)
  const orderId = `TRX-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const paymentDetails: any = {
    expiryTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 Hours expiry
  };

  if (paymentMethod === "BCA_VA") {
    paymentDetails.bankName = "BCA";
    paymentDetails.vaNumber = `3901${customerPhone.replace(/[^0-9]/g, "").slice(-8)}`;
  } else if (paymentMethod === "MANDIRI_VA") {
    paymentDetails.bankName = "MANDIRI";
    paymentDetails.vaNumber = `89208${Math.floor(1000000000 + Math.random() * 9000000000)}`;
  } else if (paymentMethod === "QRIS") {
    // Generates a mock QRIS invoice code
    paymentDetails.paymentCode = `NMQ_${Math.floor(100000000000000 + Math.random() * 900000000000000)}`;
    paymentDetails.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=00020101021226300010CO.ID.QRIS.WWW01189360052200000123455204000053033605802ID5920Toko%20Online%20ID6004Jkt6105123456304${Math.floor(1000 + Math.random() * 9000)}`;
  } else if (paymentMethod === "KARTU_KREDIT") {
    paymentDetails.paymentCode = `CC_TOKEN_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }

  const newOrder: Order = {
    id: orderId,
    customerName,
    customerEmail,
    customerPhone,
    customerAddress,
    items: orderItems,
    total: totalCalculated,
    status: "Menunggu Pembayaran",
    paymentMethod,
    paymentDetails,
    createdAt: new Date().toISOString(),
  };

  db.orders.push(newOrder);
  writeDatabase(db);

  res.status(211).json(newOrder);
});

// Pay simulation (triggers payment webhook/action in gateway simulator)
app.post("/api/orders/:id/pay", (req, res) => {
  const { id } = req.params;
  const db = readDatabase();
  const orderIdx = db.orders.findIndex((o) => o.id === id);

  if (orderIdx === -1) {
    return res.status(404).json({ error: "Pesanan tidak ditemukan." });
  }

  const order = db.orders[orderIdx];
  if (order.status !== "Menunggu Pembayaran") {
    return res.status(400).json({ error: `Pesanan sudah diproses dengan status: ${order.status}` });
  }

  // Deduct products stock upon payment confirmation
  let stockError = null;
  const updatedProducts = [...db.products];

  for (const item of order.items) {
    const prodIdx = updatedProducts.findIndex((p) => p.id === item.id);
    if (prodIdx === -1) {
      stockError = `Produk '${item.name}' tidak ditemukan di katalog.`;
      break;
    }
    if (updatedProducts[prodIdx].stock < item.quantity) {
      stockError = `Stok untuk '${item.name}' tiba-tiba habis. Gagal melakukan checkout!`;
      break;
    }
    // Subtract stock
    updatedProducts[prodIdx].stock -= item.quantity;
  }

  if (stockError) {
    return res.status(400).json({ error: stockError });
  }

  // Success payment simulation
  order.status = "Lunas";
  db.products = updatedProducts;
  writeDatabase(db);

  res.json({ message: "Simulasi pembayaran berhasil! Status pesanan kini LUNAS.", order });
});

// Admin update statuses
app.put("/api/orders/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses: OrderStatus[] = ["Menunggu Pembayaran", "Lunas", "Dibatalkan", "Dikirim", "Selesai"];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: "Status pesanan tidak valid." });
  }

  const db = readDatabase();
  const orderIdx = db.orders.findIndex((o) => o.id === id);
  if (orderIdx === -1) {
    return res.status(404).json({ error: "Pesanan tidak ditemukan." });
  }

  db.orders[orderIdx].status = status as OrderStatus;
  writeDatabase(db);
  res.json(db.orders[orderIdx]);
});

// 3. STATS API
app.get("/api/stats", (req, res) => {
  const db = readDatabase();
  
  const totalSales = db.orders
    .filter((o) => o.status === "Lunas" || o.status === "Dikirim" || o.status === "Selesai")
    .reduce((sum, o) => sum + o.total, 0);

  const stats = {
    totalSales,
    totalOrders: db.orders.length,
    totalProducts: db.products.length,
    pendingOrdersCount: db.orders.filter((o) => o.status === "Menunggu Pembayaran").length,
  };

  res.json(stats);
});


// ----------------------------------------------------
// VITE DEV / PRODUCTION INGRESS HANDLERS
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Belanja Online running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
