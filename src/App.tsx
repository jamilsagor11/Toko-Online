import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Minus, 
  Trash2, 
  Edit, 
  Trash, 
  Check, 
  DollarSign, 
  TrendingUp, 
  Package, 
  Clock, 
  ShoppingBag, 
  ExternalLink,
  Tag,
  Layers,
  ArrowRight,
  Info,
  ChevronRight,
  Smartphone,
  Copy,
  AlertCircle
} from "lucide-react";
import Header from "./components/Header";
import ProductCard from "./components/ProductCard";
import CartDrawer from "./components/CartDrawer";
import CheckoutModal from "./components/CheckoutModal";
import { Product, CartItem, Order, DashboardStats, OrderStatus } from "./types";
import { formatRupiah } from "./utils/format";

export default function App() {
  // Products & Catalog State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Checkout & Invoice Flow
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<Order | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // App notification state
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Admin Portal State
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminTab, setAdminTab] = useState<'katalog' | 'pesanan' | 'statistik'>('statistik');
  const [stats, setStats] = useState<DashboardStats>({ totalSales: 0, totalOrders: 0, totalProducts: 0, pendingOrdersCount: 0 });
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [orderFilter, setOrderFilter] = useState<string>("Semua");

  // Admin Forms State
  const [newProductForm, setNewProductForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "Makanan & Minuman",
    image: ""
  });
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Fetch initial products and setup categories
  useEffect(() => {
    fetchProducts();
    
    // Load existing cart from local storage
    const storedCart = localStorage.getItem("toko_cart");
    if (storedCart) {
      try {
        setCart(JSON.parse(storedCart));
      } catch (err) {
        console.error("Gagal parse keranjang", err);
      }
    }
  }, []);

  // Sync cart to local storage
  const saveCartToStorage = (updatedCart: CartItem[]) => {
    setCart(updatedCart);
    localStorage.setItem("toko_cart", JSON.stringify(updatedCart));
  };

  // Toast notifier helper
  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Core API Fetches
  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
        
        // Extract categories dynamically
        const uniqueCats: string[] = Array.from(new Set(data.map((p: Product) => p.category)));
        setCategories(uniqueCats);
      }
    } catch (err) {
      console.error("Gagal mengambil daftar produk", err);
      showNotification("Gagal terhubung dengan server API.", "error");
    }
  };

  const fetchAdminOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        // Sort descending by order date
        setAdminOrders(data.reverse());
      }
    } catch (err) {
      console.error("Gagal mengambil daftar pesanan", err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Gagal mengambil statistik dashboard", err);
    }
  };

  // Trigger admin data fetching when admin mode changes
  useEffect(() => {
    if (isAdminMode) {
      fetchAdminOrders();
      fetchStats();
      fetchProducts();
    }
  }, [isAdminMode, adminTab]);

  // ----------------------------------------------------
  // CATALOG ACTIONS
  // ----------------------------------------------------
  
  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      showNotification(`Maaf, stok ${product.name} telah habis.`, "error");
      return;
    }

    const updatedCart = [...cart];
    const existingIdx = updatedCart.findIndex((item) => item.productId === product.id);

    if (existingIdx > -1) {
      const currentQty = updatedCart[existingIdx].quantity;
      if (currentQty >= product.stock) {
        showNotification(`Jumlah pembelian melebihi stok yang tersedia (${product.stock} Unit).`, "error");
        return;
      }
      updatedCart[existingIdx].quantity += 1;
    } else {
      updatedCart.push({ productId: product.id, quantity: 1 });
    }

    saveCartToStorage(updatedCart);
    showNotification(`Dimasukkan ke keranjang: ${product.name}`);
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    const updatedCart = cart.map((item) => {
      if (item.productId === productId) {
        const newQty = item.quantity + delta;
        const prod = products.find((p) => p.id === productId);
        
        if (prod && newQty > prod.stock) {
          showNotification(`Stok untuk '${prod.name}' terbatas pada ${prod.stock} unit.`, "error");
          return item;
        }

        return { ...item, quantity: Math.max(1, newQty) };
      }
      return item;
    });

    saveCartToStorage(updatedCart);
  };

  const handleRemoveCartItem = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    const updatedCart = cart.filter((item) => item.productId !== productId);
    saveCartToStorage(updatedCart);
    if (prod) {
      showNotification(`Dihapus dari keranjang: ${prod.name}`);
    }
  };

  // ----------------------------------------------------
  // CHECKOUT & GATEWAY FLOWS
  // ----------------------------------------------------
  
  const handleOpenCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleSubmitCheckout = async (customerDetails: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    customerAddress: string;
    paymentMethod: string;
  }) => {
    setIsPlacingOrder(true);
    try {
      const orderData = {
        ...customerDetails,
        items: cart,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        const createdOrder: Order = await res.json();
        
        // Zero-out active buyer's shopping cart
        saveCartToStorage([]);
        setIsCheckoutOpen(false);
        
        // Push onto active invoice slot so they can complete mock payment
        setActiveInvoice(createdOrder);
        showNotification("Pesanan berhasil dibuat! Selesaikan pembayaran Anda.");
      } else {
        const errData = await res.json();
        showNotification(errData.error || "Gagal memproses checkout.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification("Terjadi kekeliruan koneksi saat submit order.", "error");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // Simulation of payments success
  const handleSimulatePayment = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/pay`, {
        method: "POST",
      });

      if (res.ok) {
        const result = await res.json();
        showNotification("Simulasi Pembayaran LUNAS Berhasil!");
        
        // Update current invoice view
        if (activeInvoice && activeInvoice.id === orderId) {
          setActiveInvoice({
            ...activeInvoice,
            status: "Lunas",
          });
        }
        
        // Refresh products and statistics immediately
        fetchProducts();
        if (isAdminMode) {
          fetchAdminOrders();
          fetchStats();
        }
      } else {
        const errData = await res.json();
        showNotification(errData.error || "Gagal memproses pembayaran.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification("Koneksi gagal saat simulasi bayar.", "error");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // ----------------------------------------------------
  // ADMIN CONTROL ACTIONS
  // ----------------------------------------------------
  
  const handleCreateOrUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, description, price, stock, category, image } = newProductForm;

    if (!name || !price || stock === "") {
      showNotification("Nama, harga, dan jumlah stok wajib diisi.", "error");
      return;
    }

    try {
      const payload = {
        name,
        description,
        price: Number(price),
        stock: Number(stock),
        category,
        image: image.trim() !== "" ? image : undefined
      };

      let url = "/api/products";
      let method = "POST";

      if (editingProductId) {
        url = `/api/products/${editingProductId}`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        showNotification(
          editingProductId 
            ? "Spesifikasi produk berhasil diperbaharui." 
            : "Produk lokal baru berhasil ditambahkan!"
        );
        
        // Clear Form states
        setNewProductForm({
          name: "",
          description: "",
          price: "",
          stock: "",
          category: "Makanan & Minuman",
          image: ""
        });
        setEditingProductId(null);
        
        // Reload directories
        fetchProducts();
        fetchStats();
      } else {
        const errData = await res.json();
        showNotification(errData.error || "Gagal menyimpan manajemen produk.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification("Gagal terhubung ke API inventori.", "error");
    }
  };

  const handleEditClick = (product: Product) => {
    setEditingProductId(product.id);
    setNewProductForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      stock: product.stock.toString(),
      category: product.category,
      image: product.image
    });
    // Scroll to form smoothly
    const element = document.getElementById("admin-product-form-head");
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus produk ini dari katalog?")) {
      return;
    }

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        showNotification("Produk berhasil dihapus dari inventori.");
        fetchProducts();
        fetchStats();
      } else {
        const errData = await res.json();
        showNotification(errData.error || "Gagal menghapus produk.", "error");
      }
    } catch (err) {
      console.error(err);
      showNotification("Koneksi gagal menghapus produk.", "error");
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        showNotification(`Status pesanan berhasil diubah menjadi: ${nextStatus}`);
        fetchAdminOrders();
        fetchStats();
      } else {
        showNotification("Gagal memperbarui status pengiriman.", "error");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------------------------------------------
  // FILTER REDUCERS & COMPUTED
  // ----------------------------------------------------

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === "Semua" || p.category === selectedCategory;
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        p.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans selection:bg-amber-100 selection:text-amber-950">
      
      {/* Dynamic Toast alerts banner */}
      {notification && (
        <div 
          id="toast-notification"
          className={`fixed bottom-6 right-6 z-50 p-4 shadow-xl border flex items-center gap-3 transition-transform max-w-md ${
            notification.type === 'error' 
              ? 'bg-rose-50 border-rose-200 text-rose-800' 
              : 'bg-[#FDFCFB] border-black/15 text-[#1A1A1A]'
          }`}
        >
          {notification.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <Check className="w-4 h-4 text-emerald-700 shrink-0" />
          )}
          <span className="text-xs font-semibold uppercase tracking-wider">{notification.message}</span>
        </div>
      )}

      {/* Main Elegant Header */}
      <Header
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        isAdmin={isAdminMode}
        onToggleAdmin={() => setIsAdminMode(!isAdminMode)}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        categories={categories}
      />

      {/* Shopping Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        products={products}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={handleOpenCheckout}
      />

      {/* Form checkout step overlays */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        products={products}
        isPlacingOrder={isPlacingOrder}
        onSubmitCheckout={handleSubmitCheckout}
      />

      {/* Core Body Container */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-10">

        {/* INVOICE VIEW OVERLAY SCREEN (If there's an active unpaid invoice generated) */}
        {activeInvoice && (
          <div id="invoice-details-card" className="mb-14 bg-[#F5F2ED] border border-black/10 p-8 sm:p-12 relative flex flex-col md:flex-row gap-10">
            {/* Stamp marker */}
            <span className="absolute top-6 right-6 font-mono text-[9px] uppercase tracking-widest text-[#1A1A1A]/40 font-bold">
              ID KODE: {activeInvoice.id}
            </span>

            {/* Left information breakdown */}
            <div className="flex-1 space-y-6">
              <span className="text-[10px] uppercase tracking-[0.4em] text-amber-900 font-bold block">
                Simulator Payment Gateway (Midtrans)
              </span>

              <h2 className="text-4xl font-serif italic text-black leading-tight">
                Menunggu Pembayaran
              </h2>
              
              <p className="text-sm font-light text-neutral-600 leading-relaxed max-w-lg">
                Pesanan atas nama <strong className="font-semibold text-black">{activeInvoice.customerName}</strong> telah berhasil diterbitkan. 
                Sistem simulasi kami menggunakan simulasi sandbox tanpa melibatkan saldo asli. Mohon salin info pembayaran di samping demi simulasi.
              </p>

              {/* Recipient Details sheet */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold uppercase tracking-wider text-neutral-500 border-t border-black/5 pt-6">
                <div>
                  <span className="text-[9px] text-neutral-400 block mb-0.5">Metode Pembayaran</span>
                  <span className="text-black font-bold font-mono">{activeInvoice.paymentMethod.replace("_", " ")}</span>
                </div>
                <div>
                  <span className="text-[9px] text-neutral-400 block mb-0.5">Total Tagihan</span>
                  <span className="text-amber-900 font-bold font-mono text-sm">{formatRupiah(activeInvoice.total)}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[9px] text-neutral-400 block mb-0.5">Alamat Pengiriman</span>
                  <span className="text-black normal-case font-light leading-relaxed block">{activeInvoice.customerAddress}</span>
                </div>
              </div>

              {/* Close invoice view */}
              <div className="flex gap-4 pt-4">
                <button
                  id="close-invoice-btn"
                  onClick={() => setActiveInvoice(null)}
                  className="px-6 py-3 border border-black text-[10px] uppercase tracking-widest font-bold hover:bg-black hover:text-white transition-all cursor-pointer"
                >
                  Tutup Tampilan Tagihan
                </button>
              </div>
            </div>

            {/* Right Payment Actions Box */}
            <div className="w-full md:w-[360px] bg-white border border-black/5 p-6 flex flex-col justify-between shadow-xl">
              <div className="space-y-4">
                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#1A1A1A]">Instruksi Bayar</span>
                  <span className="text-[9px] font-mono bg-amber-50 text-amber-800 px-2 py-0.5 rounded-none font-bold">SANDBOX</span>
                </div>

                {/* Simulated Payment Gateway Output based on methods */}
                {activeInvoice.paymentMethod === "QRIS" && activeInvoice.paymentDetails?.qrCodeUrl ? (
                  <div className="text-center py-2 space-y-4">
                    <div className="p-3 bg-[#FDFCFB] border border-black/5 inline-block">
                      <img 
                        src={activeInvoice.paymentDetails.qrCodeUrl} 
                        alt="QRIS Simulator" 
                        className="w-48 h-48 mx-auto"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">Scan QRIS Nasional</p>
                      <span className="text-[11px] font-semibold font-mono text-rose-500 mt-1 block">Toko Online ID (Simulasi)</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#F5F2ED] p-4 text-xs font-semibold uppercase tracking-wider space-y-3">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Nomor Virtual Account</span>
                      <button 
                        id="copy-va-btn"
                        onClick={() => copyToClipboard(activeInvoice.paymentDetails?.vaNumber || "3901")}
                        className="text-amber-800 hover:text-amber-950 flex items-center gap-1 cursor-pointer font-bold text-[10px]"
                      >
                        {copiedText ? "Tersalin!" : <><Copy className="w-3 h-3" /> Salin</>}
                      </button>
                    </div>
                    <span className="text-lg font-bold font-mono tracking-widest text-black block select-all">
                      {activeInvoice.paymentDetails?.vaNumber || "3910123483984"}
                    </span>
                    <span className="text-[9px] text-[#1A1A1A]/50 block font-light leading-normal normal-case">
                      Transfer dari ATM, m-banking, atau internet banking tujuan Bank {activeInvoice.paymentDetails?.bankName || "BCA"}.
                    </span>
                  </div>
                )}
              </div>

              {/* Trigger Instant success simulation */}
              <div className="mt-8 pt-4 border-t border-black/5 space-y-2">
                <button
                  id="simulate-pay-now-btn"
                  onClick={() => handleSimulatePayment(activeInvoice.id)}
                  disabled={activeInvoice.status === "Lunas"}
                  className={`w-full py-3.5 text-center text-xs uppercase tracking-widest font-bold font-mono transition-all cursor-pointer block ${
                    activeInvoice.status === "Lunas"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-300"
                      : "bg-black text-white hover:bg-neutral-800"
                  }`}
                >
                  {activeInvoice.status === "Lunas" ? (
                    <span className="flex items-center justify-center gap-1">
                      <Check className="w-4 h-4" /> PEMBAYARAN LUNAS
                    </span>
                  ) : (
                    "Instant SImulasi Bayar (Lunas)"
                  )}
                </button>
                <p className="text-[9px] text-neutral-400 font-mono text-center leading-normal">
                  Klik tombol di atas untuk mensimulasikan webhook Midtrans/Xendit lunas. Stok produk akan dikurangi otomatis.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* BRAND HERO SECTION (Hidden when in admin mode) */}
        {!isAdminMode && (
          <div id="magazine-hero-block" className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-b border-black/5 pb-16 mb-16 items-center">
            
            {/* Left Editorial Catchphrase */}
            <div className="lg:col-span-7 space-y-6">
              <span className="text-[10px] uppercase tracking-[0.40em] text-amber-900 font-extrabold block">
                Project Scope: Full Stack E-Commerce // Local Craft
              </span>
              
              <h1 className="text-[64px] sm:text-[92px] lg:text-[110px] font-serif leading-[0.9] tracking-tighter text-black">
                Modern<br/><span className="italic font-light text-neutral-800">Craft</span>
              </h1>
              
              <p className="max-w-md text-sm leading-relaxed text-neutral-500 font-light pr-4 block">
                Platform butik e-commerce premium karya anak bangsa. Mengembangkan keindahan kerajinan lokal Indonesia dengan 
                kecanggihan payment gateway otomatis (Virtual Account, QRIS), kendali stok responsif, serta portal dashboard manajemen admin.
              </p>

              {/* Action buttons */}
              <div className="flex gap-4 pt-1 flex-wrap">
                <a 
                  href="#products-catalog-section"
                  className="px-6 py-3.5 bg-black text-white text-[10px] uppercase tracking-widest font-bold hover:bg-neutral-800 transition-colors block text-center"
                >
                  Jelajahi Produk
                </a>
                <button 
                  id="nav-to-admin-btn"
                  onClick={() => {
                    setIsAdminMode(true);
                    setAdminTab('statistik');
                  }}
                  className="px-6 py-3.5 border border-black text-[#1A1A1A] text-[10px] uppercase tracking-widest font-bold hover:bg-black hover:text-white transition-colors block text-center"
                >
                  Admin Workspace Dashboard
                </button>
              </div>
            </div>

            {/* Right Aesthetic banner image block */}
            <div className="lg:col-span-5 bg-[#F5F2ED] p-8 md:p-12 relative flex flex-col justify-between aspect-[4/3] border border-black/5">
              <div className="absolute top-6 right-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[9px] font-mono tracking-widest text-[#1A1A1A]/70 uppercase font-bold">API GATEWAYS LIVE</span>
              </div>
              
              <div className="mt-8 space-y-3">
                <span className="text-[9px] uppercase tracking-widest font-mono text-amber-900 block font-bold">Batik, Kopi & Aksesoris Lokal</span>
                <h3 className="text-2xl font-serif font-light italic leading-snug max-w-xs text-neutral-800 block">
                  "Menghidupkan seni tradisi nusantara lewat genggaman era digital."
                </h3>
              </div>

              <div className="bg-[#FDFCFB] p-4 border border-black/5 shadow-md flex items-center justify-between mt-6">
                <div className="flex gap-3 items-center">
                  <div className="w-8 h-8 bg-amber-50 border border-amber-900/10 flex items-center justify-center font-mono text-[10px] font-bold text-amber-900">
                    ID
                  </div>
                  <div>
                    <div className="text-[9px] uppercase font-extrabold tracking-wider">Metode Pembayaran</div>
                    <div className="text-[10px] text-neutral-500 font-mono">BCA VA / MANDIRI VA / QRIS</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ----------------------------------------------------
            BUYERS FRONTEND: GENERAL PRODUCTS CATALOGUE VIEW
            ---------------------------------------------------- */}
        {!isAdminMode && (
          <div id="products-catalog-section" className="space-y-10 scroll-mt-24">
            
            {/* Filter Pill Row */}
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 border-b border-black/5 pb-6">
              <div>
                <h2 className="text-3xl font-serif italic text-black tracking-tight font-medium">Bilik Katalog</h2>
                <p className="text-[10px] tracking-widest text-neutral-400 mt-1 uppercase font-semibold">Menampilkan karya pilihan berkelas</p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {["Semua", ...categories].map((cat) => (
                  <button
                    key={cat}
                    id={`filter-cat-${cat}`}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 text-[10px] uppercase tracking-wider font-bold border cursor-pointer transition-all ${
                      selectedCategory === cat
                        ? "bg-black text-white border-black"
                        : "border-black/10 bg-transparent text-[#1A1A1A] hover:border-black"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Products Grid list */}
            {filteredProducts.length === 0 ? (
              <div id="no-products-holder" className="py-24 text-center border border-dashed border-black/10">
                <p className="text-sm text-neutral-400 font-serif italic">Tidak ditemukan produk maha karya yang cocok dengan kata kunci atau kategori tersebut.</p>
                <button
                  id="reset-filters-btn"
                  onClick={() => { setSelectedCategory("Semua"); setSearchTerm(""); }}
                  className="mt-4 px-5 py-2 border border-black hover:bg-black hover:text-white transition-all text-[10px] uppercase tracking-widest font-bold cursor-pointer"
                >
                  Reset Pencarian
                </button>
              </div>
            ) : (
              <div id="products-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {filteredProducts.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    onAddToCart={handleAddToCart}
                    onViewProduct={(p) => setSelectedProduct(p)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ----------------------------------------------------
            ADMIN WORKSPACE DASHBOARD SUITE Section
            ---------------------------------------------------- */}
        {isAdminMode && (
          <div id="admin-workspace" className="space-y-8 animate-fadeIn">
            
            {/* Header Area Workspace */}
            <div className="border-b border-black/5 pb-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-amber-900 block font-bold uppercase">Workspace Eksekutif</span>
                <h2 className="text-3xl font-serif text-black leading-tight mt-1">Dashboard Portal Pengelola</h2>
              </div>

              {/* Sub-tabs admin */}
              <div className="flex gap-2 flex-wrap">
                <button
                  id="tab-stat-trigger"
                  onClick={() => setAdminTab('statistik')}
                  className={`px-4 py-2.5 text-[10px] uppercase tracking-wider font-bold border cursor-pointer transition-all ${
                    adminTab === 'statistik'
                      ? "bg-black text-white border-black"
                      : "border-black/10 text-neutral-500 hover:border-black hover:text-black"
                  }`}
                >
                  Laporan Ringkas
                </button>
                <button
                  id="tab-katalog-trigger"
                  onClick={() => setAdminTab('katalog')}
                  className={`px-4 py-2.5 text-[10px] uppercase tracking-wider font-bold border cursor-pointer transition-all ${
                    adminTab === 'katalog'
                      ? "bg-black text-white border-black"
                      : "border-black/10 text-neutral-500 hover:border-black hover:text-black"
                  }`}
                >
                  Katalog Inventori
                </button>
                <button
                  id="tab-pesanan-trigger"
                  onClick={() => setAdminTab('pesanan')}
                  className={`px-4 py-2.5 text-[10px] uppercase tracking-wider font-bold border cursor-pointer transition-all ${
                    adminTab === 'pesanan'
                      ? "bg-black text-white border-black"
                      : "border-black/10 text-neutral-500 hover:border-black hover:text-black"
                  }`}
                >
                  Dua Pesanan Masuk
                </button>
              </div>
            </div>

            {/* TAB 1: SUMMARY STATS LAPORAN */}
            {adminTab === 'statistik' && (
              <div id="admin-stats-tab" className="space-y-8">
                {/* Visual statistics grid layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  {/* Card Total Sales */}
                  <div className="bg-[#F5F2ED] border border-black/5 p-6 flex flex-col justify-between shadow-sm">
                    <span className="text-[9px] uppercase tracking-widest font-mono text-neutral-400 block font-bold">Total Nilai Penjualan</span>
                    <span className="text-2xl font-serif text-black mt-3 block font-bold font-mono">
                      {formatRupiah(stats.totalSales)}
                    </span>
                    <span className="text-[9px] text-emerald-700 font-mono mt-2 block font-extrabold tracking-wider">▲ SIMULASI LIVE</span>
                  </div>

                  {/* Card Total Orders */}
                  <div className="bg-[#F5F2ED] border border-black/5 p-6 flex flex-col justify-between shadow-sm">
                    <span className="text-[9px] uppercase tracking-widest font-mono text-neutral-400 block font-bold">Jumlah Pesanan Terdaftar</span>
                    <span className="text-3xl font-serif text-black mt-3 block font-bold font-mono">
                      {stats.totalOrders} <span className="text-xs font-sans text-neutral-400 font-light">Transaksi</span>
                    </span>
                    <span className="text-[9px] text-neutral-400 font-mono mt-2 block tracking-wider uppercase">Semua Status</span>
                  </div>

                  {/* Card Total Products */}
                  <div className="bg-[#F5F2ED] border border-black/5 p-6 flex flex-col justify-between shadow-sm">
                    <span className="text-[9px] uppercase tracking-widest font-mono text-neutral-400 block font-bold">Varian Produk Aktif</span>
                    <span className="text-3xl font-serif text-black mt-3 block font-bold font-mono">
                      {stats.totalProducts} <span className="text-xs font-sans text-neutral-400 font-light">Katalog</span>
                    </span>
                    <span className="text-[9px] text-neutral-400 font-mono mt-2 block tracking-wider uppercase font-light">Koleksi Terdaftar</span>
                  </div>

                  {/* Card Pending Orders */}
                  <div className="bg-[#F5F2ED] border border-black/5 p-6 flex flex-col justify-between shadow-sm">
                    <span className="text-[9px] uppercase tracking-widest font-mono text-neutral-400 block font-bold">Menunggu Atensi Bayar</span>
                    <span className="text-3xl font-serif text-rose-800 mt-3 block font-bold font-mono">
                      {stats.pendingOrdersCount} <span className="text-xs font-sans text-neutral-400 font-light">Tagihan</span>
                    </span>
                    <span className="text-[9px] text-rose-500 font-mono mt-2 block font-bold tracking-wider uppercase">Unprocessed Webhook</span>
                  </div>

                </div>

                {/* Technical Overview specifications */}
                <div className="p-8 border border-black/5 bg-[#FDFCFB] grid grid-cols-1 md:grid-cols-2 gap-8 items-center mt-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-serif italic text-black">Akurasi & Integritas Data Toko</h3>
                    <p className="text-xs text-neutral-500 leading-relaxed font-light">
                      Server mengunggah basis data produk dan pesanan dari media repositori lokal terenkripsi di rute <code className="bg-[#F5F2ED] px-1 font-mono text-[10px]">db.json</code>. 
                      Setiap modifikasi harga produk atau pemrosesan pengiriman pesanan (Shipping webhooks) memicu perubahan stok berkala demi keamanan asimetris yang konsisten.
                    </p>
                    <div className="text-[10px] uppercase font-mono tracking-wider space-y-1 block font-semibold text-neutral-500">
                      <div>✓ CSRF Perlindungan & Sanitasi Masukan Aktif</div>
                      <div>✓ Proteksi Manipulasi Nilai Sisi Klien</div>
                      <div>✓ Relational Simulation database lock</div>
                    </div>
                  </div>

                  <div className="p-6 bg-[#F5F2ED] border border-black/5 text-center space-y-3">
                    <span className="text-[10px] tracking-widest font-mono text-amber-900 block font-bold uppercase">Panduan Gateway Simulasi</span>
                    <p className="text-[11px] text-neutral-500 font-light leading-relaxed">
                      Lakukan transaksi seperti pembeli biasa melalui bilik depan. Pada rincian tagihan invoice yang muncul, klik 
                      tombol <strong className="font-semibold text-black">"Instant Simulasi Bayar"</strong>. Server akan mengonfirmasi webhook lunas, mengurangi kuantitas stok, dan meng-update penjualan di dashboard admin secara instan.
                    </p>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: KATALOG INVENTORI & MANAGER */}
            {adminTab === 'katalog' && (
              <div id="admin-inventory-tab" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left side: Add / Edit Product Form */}
                <div className="lg:col-span-4 bg-[#F5F2ED] border border-black/5 p-6 shadow-sm">
                  <h3 id="admin-product-form-head" className="font-serif italic text-lg text-black mb-4 block">
                    {editingProductId ? "Ubah Spesifikasi Karya" : "Tambah Karya Produk Baru"}
                  </h3>

                  <form onSubmit={handleCreateOrUpdateProduct} className="space-y-4 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    {/* Name */}
                    <div>
                      <label className="block mb-1 font-bold">Nama Karya Produk</label>
                      <input
                        id="form-prod-name"
                        type="text"
                        value={newProductForm.name}
                        onChange={(e) => setNewProductForm({...newProductForm, name: e.target.value})}
                        placeholder="Mis. Kopi Specialty Sipirok..."
                        className="w-full px-3 py-2 bg-white border border-black/10 focus:border-black font-semibold tracking-wider text-[11px] text-black focus:outline-none rounded-none"
                        required
                      />
                    </div>

                    {/* Category Selector */}
                    <div>
                      <label className="block mb-1 font-bold">Kategori Koleksi</label>
                      <select
                        id="form-prod-category"
                        value={newProductForm.category}
                        onChange={(e) => setNewProductForm({...newProductForm, category: e.target.value})}
                        className="w-full px-3 py-2 bg-white border border-black/10 focus:border-black font-semibold text-[11px] text-gray-800 focus:outline-none rounded-none"
                      >
                        <option>Makanan & Minuman</option>
                        <option>Pakaian & Tekstil</option>
                        <option>Kesehatan</option>
                        <option>Aksesoris</option>
                        <option>Lainnya</option>
                      </select>
                    </div>

                    {/* Price and Stock row */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Price */}
                      <div>
                        <label className="block mb-1 font-bold">Harga (IDR)</label>
                        <input
                          id="form-prod-price"
                          type="number"
                          value={newProductForm.price}
                          onChange={(e) => setNewProductForm({...newProductForm, price: e.target.value})}
                          placeholder="85000"
                          className="w-full px-3 py-2 bg-white border border-black/10 focus:border-black tracking-wider text-[11px] text-black focus:outline-none rounded-none"
                          required
                        />
                      </div>

                      {/* Stock */}
                      <div>
                        <label className="block mb-1 font-bold">Jumlah Stok</label>
                        <input
                          id="form-prod-stock"
                          type="number"
                          value={newProductForm.stock}
                          onChange={(e) => setNewProductForm({...newProductForm, stock: e.target.value})}
                          placeholder="25"
                          className="w-full px-3 py-2 bg-white border border-black/10 focus:border-black tracking-wider text-[11px] text-black focus:outline-none rounded-none"
                          required
                        />
                      </div>
                    </div>

                    {/* Image URL */}
                    <div>
                      <label className="block mb-1 font-bold">Tautan Gambar (URL Unsplash)</label>
                      <input
                        id="form-prod-image"
                        type="url"
                        value={newProductForm.image}
                        onChange={(e) => setNewProductForm({...newProductForm, image: e.target.value})}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3 py-2 bg-white border border-black/10 focus:border-black tracking-wider text-[11px] text-black focus:outline-none rounded-none"
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block mb-1 font-bold">Rincian Deskripsi Produk</label>
                      <textarea
                        id="form-prod-desc"
                        rows={3}
                        value={newProductForm.description}
                        onChange={(e) => setNewProductForm({...newProductForm, description: e.target.value})}
                        placeholder="Tulis spesifikasi kerajinan, berat bersih, bahan baku, khasiat..."
                        className="w-full px-3 py-2 bg-white border border-black/10 focus:border-black tracking-normal text-[11px] text-black focus:outline-none rounded-none normal-case font-light leading-relaxed"
                      ></textarea>
                    </div>

                    {/* Action button */}
                    <div className="flex gap-2 pt-2">
                      <button
                        id="submit-product-btn"
                        type="submit"
                        className="flex-1 bg-black hover:bg-neutral-800 text-white font-bold py-2.5 text-[10px] uppercase tracking-widest cursor-pointer text-center"
                      >
                        {editingProductId ? "Simpan Perubahan" : "Terbitkan Produk"}
                      </button>
                      {editingProductId && (
                        <button
                          id="cancel-edit-btn"
                          type="button"
                          onClick={() => {
                            setEditingProductId(null);
                            setNewProductForm({ name: "", description: "", price: "", stock: "", category: "Makanan & Minuman", image: "" });
                          }}
                          className="px-3 bg-neutral-200 text-neutral-800 text-[10px] uppercase tracking-widest font-bold hover:bg-neutral-300"
                        >
                          Batal
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* Right side: Catalog Items List */}
                <div className="lg:col-span-8 space-y-4">
                  <h3 className="font-serif italic text-lg text-black block">Log Fisik Koleksi Catalog</h3>
                  
                  <div className="border border-black/10 overflow-x-auto">
                    <table id="products-admin-table" className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#F5F2ED] border-b border-black/10 uppercase tracking-wider font-semibold text-[#1A1A1A]">
                          <th className="p-4">Koleksi</th>
                          <th className="p-4">Kategori</th>
                          <th className="p-4">Harga Unit</th>
                          <th className="p-4">Sisa Stok</th>
                          <th className="p-4 text-right">Manajemen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/5 bg-[#FDFCFB]">
                        {products.map((prod) => (
                          <tr key={prod.id} id={`admin-row-${prod.id}`} className="hover:bg-neutral-50/50">
                            {/* Product Info */}
                            <td className="p-4 min-w-[200px]">
                              <div className="flex items-center gap-3">
                                <img
                                  src={prod.image}
                                  alt={prod.name}
                                  className="w-8 h-12 object-cover border border-black/5"
                                />
                                <div>
                                  <span className="font-bold text-[#1A1A1A] block">{prod.name}</span>
                                  <span className="text-[9px] text-neutral-400 font-mono">ID: {prod.id}</span>
                                </div>
                              </div>
                            </td>

                            {/* Category */}
                            <td className="p-4 uppercase text-[10px] tracking-wider text-neutral-500 font-semibold">
                              {prod.category}
                            </td>

                            {/* Price */}
                            <td className="p-4 font-mono font-medium text-amber-900">
                              {formatRupiah(prod.price)}
                            </td>

                            {/* Stock status */}
                            <td className="p-4 font-mono">
                              {prod.stock <= 0 ? (
                                <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 border border-rose-200">HABIS</span>
                              ) : prod.stock <= 5 ? (
                                <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 border border-amber-200">{prod.stock} UNIT!</span>
                              ) : (
                                <span className="text-emerald-700 font-bold">{prod.stock} Pcs</span>
                              )}
                            </td>

                            {/* Controls */}
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  id={`edit-prod-trigger-${prod.id}`}
                                  onClick={() => handleEditClick(prod)}
                                  className="p-1.5 hover:bg-neutral-200 text-[#1A1A1A] cursor-pointer"
                                  title="Ubah Rincian"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  id={`delete-prod-trigger-${prod.id}`}
                                  onClick={() => handleDeleteProduct(prod.id)}
                                  className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 cursor-pointer"
                                  title="Hapus Produk"
                                >
                                  <Trash className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 3: DUA PESANAN MASUK & SHIPMENTS STATUS MANAGER */}
            {adminTab === 'pesanan' && (
              <div id="admin-orders-tab" className="space-y-6">
                
                {/* Orders filtering toolbar buttons */}
                <div className="flex border-b border-black/5 pb-4 items-center justify-between gap-4">
                  <div className="flex items-center gap-1 flex-wrap">
                    {["Semua", "Menunggu Pembayaran", "Lunas", "Dikirim", "Selesai", "Dibatalkan"].map((statusOption) => (
                      <button
                        key={statusOption}
                        id={`order-filter-${statusOption.replace(/\s+/g, '-')}`}
                        onClick={() => setOrderFilter(statusOption)}
                        className={`px-3 py-1.5 text-[9px] uppercase tracking-wider font-bold border cursor-pointer transition-all ${
                          orderFilter === statusOption
                            ? "bg-[#1A1A1A] text-white border-black"
                            : "border-black/5 text-[#1A1A1A]/60 hover:border-black"
                        }`}
                      >
                        {statusOption}
                      </button>
                    ))}
                  </div>

                  <span className="text-[10px] font-mono font-bold text-neutral-400">
                    {adminOrders.filter(o => orderFilter === "Semua" || o.status === orderFilter).length} TRANS-ID
                  </span>
                </div>

                {/* Orders Stream container list */}
                {adminOrders.filter(o => orderFilter === "Semua" || o.status === orderFilter).length === 0 ? (
                  <div id="no-orders-recorded" className="py-24 text-center border border-dashed border-black/10">
                    <p className="text-sm text-neutral-400 font-serif italic">Belum ada catatan pesanan di segmen status ini.</p>
                  </div>
                ) : (
                  <div id="orders-stream" className="space-y-4">
                    {adminOrders
                      .filter(o => orderFilter === "Semua" || o.status === orderFilter)
                      .map((order) => (
                        <div 
                          key={order.id} 
                          id={`order-block-${order.id}`}
                          className="border border-black/5 bg-[#FDFCFB] p-6 grid grid-cols-1 md:grid-cols-12 gap-6 relative"
                        >
                          {/* Left Order brief */}
                          <div className="md:col-span-4 space-y-3">
                            <div className="flex justify-between items-baseline">
                              <span className="font-mono text-[10px] text-amber-900 font-bold select-all">{order.id}</span>
                              <span className={`px-2 py-0.5 text-[9px] uppercase tracking-wider font-semibold border ${
                                order.status === "Lunas" 
                                  ? "border-emerald-200 text-emerald-800 bg-emerald-50/40" 
                                  : order.status === "Menunggu Pembayaran"
                                  ? "border-amber-200 text-amber-800 bg-amber-50/40"
                                  : order.status === "Dikirim"
                                  ? "border-blue-200 text-blue-800 bg-blue-50/40"
                                  : order.status === "Selesai"
                                  ? "border-neutral-300 text-neutral-800 bg-neutral-100"
                                  : "border-rose-200 text-rose-800 bg-rose-50/40"
                              }`}>
                                {order.status}
                              </span>
                            </div>

                            {/* Customer information details */}
                            <div className="text-[11px] leading-relaxed text-neutral-500 font-light font-sans space-y-0.5">
                              <strong className="text-black font-semibold uppercase text-xs block mb-1">{order.customerName}</strong>
                              <div>WhatsApp: {order.customerPhone}</div>
                              <div>Email: {order.customerEmail}</div>
                              <div className="mt-1 font-light italic leading-relaxed text-neutral-500 normal-case border-t border-black/[0.04] pt-1 object-cover">
                                Alamat: {order.customerAddress}
                              </div>
                            </div>
                          </div>

                          {/* Middle Cart List products included */}
                          <div className="md:col-span-5 space-y-2 border-t md:border-t-0 md:border-l border-black/5 pt-4 md:pt-0 md:pl-6">
                            <span className="text-[9px] font-mono tracking-widest text-[#1A1A1A]/40 uppercase font-bold block mb-1">Rincian Paket Terbeli</span>
                            <div className="space-y-2 max-h-[140px] overflow-y-auto">
                              {order.items.map((it, idx) => (
                                <div key={idx} className="flex gap-2 justify-between text-xs font-semibold">
                                  <span className="text-neutral-500 font-light truncate max-w-[200px]">{it.name}</span>
                                  <span className="font-mono text-neutral-700 shrink-0 font-medium">
                                    {it.quantity} x {formatRupiah(it.price)}
                                  </span>
                                </div>
                              ))}
                            </div>
                            <div className="border-t border-black/5 pt-2 flex justify-between items-baseline mt-4">
                              <span className="text-[10px] uppercase font-bold text-neutral-500">Nilai Transaksi</span>
                              <span className="text-sm font-bold font-mono text-amber-900">{formatRupiah(order.total)}</span>
                            </div>
                          </div>

                          {/* Right Controls panel */}
                          <div className="md:col-span-3 flex flex-col justify-between border-t md:border-t-0 md:border-l border-black/5 pt-4 md:pt-0 md:pl-6">
                            <div>
                              <span className="text-[9px] font-mono tracking-widest text-[#1A1A1A]/40 uppercase font-bold block mb-2">Manajemen Kirim</span>
                              <p className="text-[10px] text-neutral-400 font-sans leading-normal mb-4">
                                Waktu Transaksi: {new Date(order.createdAt).toLocaleString('id-ID')}
                              </p>
                            </div>

                            {/* Action workflow status switches */}
                            <div className="space-y-1.5 pt-2">
                              {order.status === "Menunggu Pembayaran" && (
                                <button
                                  id={`sim-pay-from-admin-${order.id}`}
                                  onClick={() => handleSimulatePayment(order.id)}
                                  className="w-full text-center bg-amber-800 hover:bg-amber-950 text-white font-bold py-2 text-[9px] uppercase tracking-widest cursor-pointer"
                                >
                                  Simulasi Bayar Lunas
                                </button>
                              )}
                              {order.status === "Lunas" && (
                                <button
                                  id={`sim-ship-from-admin-${order.id}`}
                                  onClick={() => handleUpdateOrderStatus(order.id, "Dikirim")}
                                  className="w-full text-center bg-black hover:bg-neutral-800 text-white font-bold py-2 text-[9px] uppercase tracking-widest cursor-pointer"
                                >
                                  Proses Paket Dikirim
                                </button>
                              )}
                              {order.status === "Dikirim" && (
                                <button
                                  id={`sim-complete-from-admin-${order.id}`}
                                  onClick={() => handleUpdateOrderStatus(order.id, "Selesai")}
                                  className="w-full text-center bg-emerald-700 hover:bg-emerald-850 text-white font-bold py-2 text-[9px] uppercase tracking-widest cursor-pointer"
                                >
                                  Konfirmasi Paket Diterima
                                </button>
                              )}
                              
                              {order.status !== "Selesai" && order.status !== "Dibatalkan" && (
                                <button
                                  id={`sim-cancel-from-admin-${order.id}`}
                                  onClick={() => handleUpdateOrderStatus(order.id, "Dibatalkan")}
                                  className="w-full text-center border border-rose-300 hover:bg-rose-50 text-rose-700 font-bold py-2 text-[9px] uppercase tracking-widest cursor-pointer"
                                >
                                  Batalkan / Retur
                                </button>
                              )}

                              {order.status === "Selesai" && (
                                <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold text-center block uppercase tracking-widest py-1 border border-emerald-300 font-mono">
                                  ✓ Selesai
                                </span>
                              )}
                            </div>
                          </div>

                        </div>
                      ))}
                  </div>
                )}

              </div>
            )}

          </div>
        )}

      </div>

      {/* ----------------------------------------------------
          PRODUCT DETAIL SINGLE ITEM POPUP DIALOG
          ---------------------------------------------------- */}
      {selectedProduct && (
        <div id="product-detail-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setSelectedProduct(null)} 
            className="fixed inset-0 bg-[#1A1A1A]/40 backdrop-blur-[2px]" 
          />
          
          <div className="bg-[#FDFCFB] border border-black/10 rounded-none overflow-hidden max-w-2xl w-full relative z-30 flex flex-col md:flex-row shadow-2xl">
            {/* Left Image aspect */}
            <div className="md:w-1/2 aspect-[3/4] bg-[#F5F2ED] relative">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-4 left-4 bg-white text-black text-[9px] uppercase tracking-widest font-semibold py-1 px-3 border border-black/5">
                {selectedProduct.category}
              </span>
            </div>

            {/* Right Specifications sheet */}
            <div className="p-8 md:w-1/2 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-4">
                  <h3 className="font-serif italic text-2xl text-black">{selectedProduct.name}</h3>
                  <button
                    id="close-prod-modal"
                    onClick={() => setSelectedProduct(null)}
                    className="p-1 text-neutral-400 hover:text-black cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <span className="text-base font-mono font-bold text-amber-900 block mt-2">{formatRupiah(selectedProduct.price)}</span>
                
                <p className="text-xs text-neutral-500 font-light mt-4 leading-relaxed normal-case">
                  {selectedProduct.description}
                </p>

                <div className="mt-6 space-y-1.5 text-[10px] uppercase font-mono tracking-wider font-semibold text-neutral-450">
                  <div>Model No: TR-{selectedProduct.id}</div>
                  <div>Sisa Inventori: {selectedProduct.stock} unit</div>
                  <div>Origin: Indonesia</div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-black/5">
                <button
                  id={`modal-buy-btn-${selectedProduct.id}`}
                  onClick={() => {
                    handleAddToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  disabled={selectedProduct.stock <= 0}
                  className={`w-full py-3.5 text-center text-[10px] uppercase tracking-widest font-bold font-sans transition-all cursor-pointer block ${
                    selectedProduct.stock <= 0
                      ? "border border-neutral-200 text-neutral-400 cursor-not-allowed"
                      : "bg-black text-white hover:bg-neutral-800"
                  }`}
                >
                  {selectedProduct.stock <= 0 ? "STOK KOSONG" : "Masukkan ke Keranjang"}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* FOOTER AREA */}
      <footer className="mt-20 border-t border-black/5 bg-[#F5F2ED] py-14">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 flex flex-col md:flex-row justify-between items-stretch gap-10">
          
          <div className="flex flex-col gap-2 flex-1 max-w-sm">
            <div className="text-xl font-serif italic text-[#1A1A1A]">Nusantara<span className="font-bold not-italic">Store</span></div>
            <p className="text-xs text-neutral-400 leading-normal font-light">
              Menghadirkan keindahan budaya lokal Indonesia secara modern. Dilengkapi integrasi payment gateway sandbox otomatis terbaik untuk kenyamanan belajar Anda.
            </p>
          </div>

          <div className="flex gap-12 sm:gap-16 flex-wrap md:flex-initial">
            <div className="flex flex-col gap-2">
              <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/40 font-bold">Tech Stack</span>
              <span className="text-xs font-semibold uppercase text-neutral-700">React 19 / Node.js</span>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/40 font-bold">Integrasi API</span>
              <span className="text-xs font-semibold uppercase text-neutral-700">Xendit / Midtrans VA</span>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/40 font-bold">Relational database</span>
              <span className="text-xs font-semibold uppercase text-neutral-700">Local JSON DB</span>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 border-t border-black/5 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-[9px] text-neutral-400 font-mono tracking-widest uppercase">
          <div>Protokol Kode: Nusantara-V1 // Status Deployment: Tersedia</div>
          <div>© {new Date().getFullYear()} NusantaraStore. Hak Cipta Dilindungi.</div>
        </div>
      </footer>

    </div>
  );
}

// Simple internal helper SVG icon close
function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
