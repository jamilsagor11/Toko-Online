import { X, Trash2, Minus, Plus, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CartItem, Product } from "../types";
import { formatRupiah } from "../utils/format";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  products: Product[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  products,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  
  const getProductDetails = (productId: string) => {
    return products.find((p) => p.id === productId);
  };

  // Calculate cart sum
  const cartSubtotal = cartItems.reduce((sum, item) => {
    const prod = getProductDetails(item.productId);
    return sum + (prod ? prod.price * item.quantity : 0);
  }, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Background Overlay */}
          <motion.div
            id="cart-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#1A1A1A]/50 backdrop-blur-[2px]"
          />

          {/* Cart Panel Drawer */}
          <motion.div
            id="cart-drawer-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 220 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-[#FDFCFB] shadow-2xl z-50 flex flex-col border-l border-black/10"
          >
            {/* Header section */}
            <div className="p-8 border-b border-black/5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-amber-900" />
                <span className="font-serif italic text-xl text-[#1A1A1A]">Tas Belanja</span>
                <span className="text-[10px] bg-amber-50 text-amber-800 font-mono tracking-wider px-2 py-0.5 border border-amber-900/10 font-bold">
                  {cartItems.length} KARYA
                </span>
              </div>
              <button
                id="close-cart-drawer-btn"
                onClick={onClose}
                className="p-1 text-neutral-400 hover:text-black cursor-pointer transition-colors"
                title="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart list content */}
            <div className="flex-1 overflow-y-auto p-8 space-y-5">
              {cartItems.length === 0 ? (
                <div id="empty-cart-state" className="h-full flex flex-col items-center justify-center text-center py-20">
                  <div className="p-5 bg-[#F5F2ED] rounded-full text-neutral-400 mb-4 border border-black/[0.03]">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="font-serif italic text-lg text-neutral-800">Keranjang masih kosong</h3>
                  <p className="text-xs text-neutral-400 max-w-xs mt-2 leading-relaxed">
                    Maha karya indah menunggu apresiasi Anda. Temukan produk lokal berkelas di katalog depan kami.
                  </p>
                </div>
              ) : (
                cartItems.map((item) => {
                  const prod = getProductDetails(item.productId);
                  if (!prod) return null;

                  return (
                    <motion.div
                      key={item.productId}
                      id={`cart-item-${item.productId}`}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-4 bg-[#F5F2ED]/40 border border-black/5 p-4 rounded-none relative group"
                    >
                      {/* Product Item Image */}
                      <img
                        src={prod.image}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-20 object-cover border border-black/5"
                      />

                      {/* Product Item Text Details */}
                      <div className="flex-1 min-w-0">
                        <span className="font-sans font-bold text-xs uppercase tracking-wider text-black truncate block">
                          {prod.name}
                        </span>
                        <span className="text-[11px] text-amber-900 font-serif italic block mb-2">
                          {formatRupiah(prod.price)}
                        </span>
                        
                        {/* Adjust Cart quantity widgets */}
                        <div className="flex items-center gap-2">
                          <button
                            id={`qty-minus-${item.productId}`}
                            onClick={() => onUpdateQuantity(item.productId, -1)}
                            className="w-6 h-6 bg-white flex items-center justify-center border border-black/10 text-neutral-600 hover:bg-black hover:text-white hover:border-black cursor-pointer transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-xs font-mono text-[#1A1A1A] w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            id={`qty-plus-${item.productId}`}
                            onClick={() => onUpdateQuantity(item.productId, 1)}
                            disabled={item.quantity >= prod.stock}
                            className={`w-6 h-6 bg-white flex items-center justify-center border border-black/10 text-neutral-600 hover:bg-black hover:text-white hover:border-black transition-colors ${
                              item.quantity >= prod.stock ? "opacity-30 cursor-not-allowed" : "cursor-pointer"
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Trash Delete Action */}
                      <button
                        id={`remove-item-btn-${item.productId}`}
                        onClick={() => onRemoveItem(item.productId)}
                        className="p-1.5 hover:bg-rose-50 text-neutral-400 hover:text-rose-600 rounded-none cursor-pointer transition-colors"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Bottom calculation summary */}
            {cartItems.length > 0 && (
              <div className="p-8 bg-[#F5F2ED] border-t border-black/5 space-y-4">
                <div className="flex items-center justify-between text-xs text-neutral-500 uppercase tracking-widest font-semibold">
                  <span>Subtotal</span>
                  <span className="font-bold text-sm text-[#1A1A1A] font-mono">
                    {formatRupiah(cartSubtotal)}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-xs text-neutral-500 uppercase tracking-widest font-semibold">
                  <span>Simulasi Ongkir</span>
                  <span className="font-semibold text-amber-800">
                    GRATIS ONGKIR
                  </span>
                </div>

                <div className="border-t border-black/10 pt-4 flex items-center justify-between">
                  <span className="font-serif italic text-lg text-black">Total Tagihan</span>
                  <span className="font-mono text-lg font-bold text-amber-900">
                    {formatRupiah(cartSubtotal)}
                  </span>
                </div>

                <button
                  id="checkout-trigger-btn"
                  onClick={onCheckout}
                  className="w-full bg-black hover:bg-neutral-800 text-white font-bold py-3.5 px-6 rounded-none text-xs uppercase tracking-widest active:scale-[0.99] transition-all text-center cursor-pointer block mt-2"
                >
                  Checkout Pesanan
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
