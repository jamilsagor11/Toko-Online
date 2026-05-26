import React, { useState } from "react";
import { X, CreditCard, Landmark, QrCode } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CartItem, Product } from "../types";
import { formatRupiah } from "../utils/format";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  products: Product[];
  onSubmitCheckout: (details: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    customerAddress: string;
    paymentMethod: string;
  }) => void;
  isPlacingOrder: boolean;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  products,
  onSubmitCheckout,
  isPlacingOrder,
}: CheckoutModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("BCA_VA");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const getProductDetails = (productId: string) => {
    return products.find((p) => p.id === productId);
  };

  const totalBill = cartItems.reduce((sum, item) => {
    const prod = getProductDetails(item.productId);
    return sum + (prod ? prod.price * item.quantity : 0);
  }, 0);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!name.trim()) newErrors.name = "Nama lengkap wajib diisi";
    if (!email.trim() || !email.includes("@")) newErrors.email = "Alamat email tidak valid";
    if (!phone.trim() || phone.length < 9) newErrors.phone = "Nomor WhatsApp/HP tidak valid (min. 9 digit)";
    if (!address.trim()) newErrors.address = "Alamat pengiriman wajib diisi secara lengkap";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmitCheckout({
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        customerAddress: address,
        paymentMethod,
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          
          {/* Overlay background */}
          <motion.div
            id="checkout-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1A1A1A]/40 backdrop-blur-[2px]"
          />

          {/* Modal Container */}
          <motion.div
            id="checkout-modal-content"
            initial={{ scale: 0.98, y: 10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.98, y: 10, opacity: 0 }}
            className="bg-[#FDFCFB] rounded-none overflow-hidden shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col relative z-50 border border-black/10"
          >
            {/* Header segment */}
            <div className="p-8 border-b border-black/5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-serif italic text-black tracking-tight">Formulir Pengiriman & Pembayaran</h2>
                <p className="text-[10px] tracking-widest text-[#1A1A1A]/60 uppercase font-semibold mt-1">Sertifikasi Transaksi Nusantara V1</p>
              </div>
              <button
                id="close-checkout-modal-btn"
                onClick={onClose}
                className="p-1 text-neutral-400 hover:text-black cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Split Panel: Left Details, Right Items Summaries */}
            <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Shipping details form */}
              <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
                <div>
                  <h3 className="font-sans font-bold text-xs uppercase tracking-[0.2em] text-amber-900 mb-4 block">
                    I. Alamat Pengiriman
                  </h3>

                  <div className="space-y-4">
                    {/* Name field */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-semibold text-neutral-500 mb-1.5">Nama Lengkap Penerima</label>
                      <input
                        id="customer-name-field"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama lengkap..."
                        className={`w-full px-4 py-2.5 rounded-none text-xs tracking-wider border bg-transparent focus:outline-none focus:border-black transition-all ${
                          errors.name ? "border-rose-400" : "border-black/10"
                        }`}
                      />
                      {errors.name && <span className="text-[11px] text-rose-500 mt-1 block font-light">{errors.name}</span>}
                    </div>

                    {/* Contact Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Email field */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-semibold text-neutral-500 mb-1.5">Alamat Email</label>
                        <input
                          id="customer-email-field"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="contoh@gmail.com"
                          className={`w-full px-4 py-2.5 rounded-none text-xs tracking-wider border bg-transparent focus:outline-none focus:border-black transition-all ${
                            errors.email ? "border-rose-400" : "border-black/10"
                          }`}
                        />
                        {errors.email && <span className="text-[11px] text-rose-500 mt-1 block font-light">{errors.email}</span>}
                      </div>

                      {/* Phone field */}
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider font-semibold text-neutral-500 mb-1.5">WhatsApp / Telekomunikasi</label>
                        <input
                          id="customer-phone-field"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
                          placeholder="08123xxx"
                          className={`w-full px-4 py-2.5 rounded-none text-xs tracking-wider border bg-transparent focus:outline-none focus:border-black transition-all ${
                            errors.phone ? "border-rose-400" : "border-black/10"
                          }`}
                        />
                        {errors.phone && <span className="text-[11px] text-rose-500 mt-1 block font-light">{errors.phone}</span>}
                      </div>
                    </div>

                    {/* Shipping Address field */}
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-semibold text-neutral-500 mb-1.5">Alamat Lengkap Tujuan</label>
                      <textarea
                        id="customer-address-field"
                        rows={3}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kota, provinsi..."
                        className={`w-full px-4 py-2.5 rounded-none text-xs tracking-wider border bg-transparent focus:outline-none focus:border-black transition-all ${
                          errors.address ? "border-rose-400" : "border-black/10"
                        }`}
                      ></textarea>
                      {errors.address && <span className="text-[11px] text-rose-500 mt-1 block font-light">{errors.address}</span>}
                    </div>
                  </div>
                </div>

                <div className="border-t border-black/5 pt-6">
                  <h3 className="font-sans font-bold text-xs uppercase tracking-[0.2em] text-amber-900 mb-4 block">
                    II. Metode Pembayaran Gateway
                  </h3>

                  {/* Payment selector UI */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    
                    {/* BCA VA */}
                    <div
                      id="pay-bca-option"
                      onClick={() => setPaymentMethod("BCA_VA")}
                      className={`p-4 border rounded-none flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:border-black ${
                        paymentMethod === "BCA_VA"
                          ? "border-black bg-black/[0.02] text-black"
                          : "border-black/10 text-neutral-400"
                      }`}
                    >
                      <Landmark className="w-5 h-5 mb-2 text-blue-600" />
                      <span className="font-bold text-[10px] uppercase tracking-wider text-black block leading-normal">BCA Virtual Account</span>
                      <span className="text-[9px] text-neutral-400 mt-1">Automatic verification</span>
                    </div>

                    {/* Mandiri VA */}
                    <div
                      id="pay-mandiri-option"
                      onClick={() => setPaymentMethod("MANDIRI_VA")}
                      className={`p-4 border rounded-none flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:border-black ${
                        paymentMethod === "MANDIRI_VA"
                          ? "border-black bg-black/[0.02] text-black"
                          : "border-black/10 text-neutral-400"
                      }`}
                    >
                      <Landmark className="w-5 h-5 mb-2 text-amber-500" />
                      <span className="font-bold text-[10px] uppercase tracking-wider text-black block leading-normal">Mandiri VA</span>
                      <span className="text-[9px] text-neutral-400 mt-1">Automatic verification</span>
                    </div>

                    {/* QRIS */}
                    <div
                      id="pay-qris-option"
                      onClick={() => setPaymentMethod("QRIS")}
                      className={`p-4 border rounded-none flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:border-black ${
                        paymentMethod === "QRIS"
                          ? "border-black bg-black/[0.02] text-black"
                          : "border-black/10 text-neutral-400"
                      }`}
                    >
                      <QrCode className="w-5 h-5 mb-2 text-rose-500" />
                      <span className="font-bold text-[10px] uppercase tracking-wider text-black block leading-normal">QRIS Cashless</span>
                      <span className="text-[9px] text-neutral-400 mt-1">Instant QR scanning</span>
                    </div>

                  </div>
                </div>
              </form>

              {/* Right Order review */}
              <div className="lg:col-span-5 bg-[#F5F2ED] p-6 rounded-none border border-black/5 flex flex-col justify-between">
                <div>
                  <h3 className="font-sans font-bold text-xs uppercase tracking-[0.15em] text-[#1A1A1A] mb-4 block">Bag Keranjang Anda</h3>
                  
                  {/* Cart review items */}
                  <div className="space-y-4 max-h-[30vh] overflow-y-auto mb-6 pr-1">
                    {cartItems.map((item) => {
                      const prod = getProductDetails(item.productId);
                      if (!prod) return null;

                      return (
                        <div key={item.productId} className="flex gap-3 text-xs justify-between items-start border-b border-black/[0.05] pb-3">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-14 object-cover border border-black/5"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="font-sans font-bold text-xs uppercase tracking-wide text-neutral-800 block truncate">{prod.name}</span>
                            <span className="text-neutral-500 font-serif italic block">{item.quantity} Unit x {formatRupiah(prod.price)}</span>
                          </div>
                          <span className="font-mono text-neutral-900 shrink-0 font-medium ml-2">
                            {formatRupiah(prod.price * item.quantity)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Calculations */}
                  <div className="space-y-2.5 border-t border-black/10 pt-4 text-[10px] tracking-wider uppercase font-semibold text-neutral-500">
                    <div className="flex items-center justify-between">
                      <span>Total Karya</span>
                      <span className="font-mono text-neutral-700">{cartItems.length} Varian</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span>Metode Pengiriman</span>
                      <span className="text-amber-800">FREE COURIER (ID)</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-black/10 pt-4 mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-serif italic text-base text-black">Total Transaksi</span>
                    <span className="font-mono text-base font-bold text-amber-900">
                      {formatRupiah(totalBill)}
                    </span>
                  </div>

                  <button
                    id="submit-order-btn"
                    onClick={handleSubmit}
                    disabled={isPlacingOrder}
                    className="w-full bg-black hover:bg-neutral-800 text-white font-bold py-3.5 px-4 rounded-none uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isPlacingOrder ? (
                      <span className="animate-pulse">Sedang memproses...</span>
                    ) : (
                      <>
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Selesaikan & Bayar</span>
                      </>
                    )}
                  </button>
                </div>

              </div>

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
