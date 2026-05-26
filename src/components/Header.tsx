import { ShoppingBag, ShoppingCart, UserCheck, ShieldAlert, Search, X } from "lucide-react";
import { motion } from "motion/react";

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  isAdmin: boolean;
  onToggleAdmin: () => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedCategory: string;
  onCategoryChange: (val: string) => void;
  categories: string[];
}

export default function Header({
  cartCount,
  onOpenCart,
  isAdmin,
  onToggleAdmin,
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#FDFCFB]/95 backdrop-blur-md border-b border-black/5 transition-all duration-350">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
        <div className="flex items-center justify-between h-22 gap-4">
          
          {/* Logo & Brand: Editorial style "NusantaraStore" */}
          <div 
            id="brand-logo"
            className="flex flex-col cursor-pointer select-none" 
            onClick={() => {
              onCategoryChange("Semua");
              if (isAdmin) onToggleAdmin();
            }}
          >
            <span className="text-2xl sm:text-3xl font-serif italic tracking-tight text-[#1A1A1A]">
              Nusantara<span className="font-bold not-italic text-amber-800">Store</span>
            </span>
            <span className="text-[9px] font-mono tracking-[0.35em] text-neutral-400 uppercase font-semibold mt-0.5">
              MODERN CRAFT // V1
            </span>
          </div>

          {/* Search Bar - Aesthetic Line input */}
          {!isAdmin && (
            <div className="hidden md:flex flex-1 max-w-sm mx-10 relative">
              <span className="absolute left-0 top-1/2 -translate-y-1/2 text-neutral-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                id="search-input"
                type="text"
                placeholder="Cari maha karya..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-6 pr-8 py-2 bg-transparent border-b border-black/10 text-xs tracking-wider placeholder-neutral-400 focus:outline-none focus:border-black transition-all text-[#1A1A1A]"
              />
              {searchTerm && (
                <button
                  id="clear-search-btn"
                  onClick={() => onSearchChange("")}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Actions Bar */}
          <div className="flex items-center gap-6">
            
            {/* Quick Category Menu for Desktop */}
            {!isAdmin && (
              <div className="hidden lg:flex items-center gap-6 mr-4">
                {["Semua", ...categories].slice(0, 4).map((cat) => (
                  <button
                    key={cat}
                    id={`cat-btn-${cat}`}
                    onClick={() => onCategoryChange(cat)}
                    className={`text-[10px] uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer py-1 ${
                      selectedCategory === cat
                        ? "text-amber-800 border-b border-amber-800"
                        : "text-neutral-500 hover:text-[#1A1A1A] hover:opacity-80"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Admin Toggle Button - Editorial Solid Button */}
            <button
              id="admin-toggle-btn"
              onClick={onToggleAdmin}
              className={`flex items-center gap-2 px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] font-bold border transition-all cursor-pointer ${
                isAdmin
                  ? "bg-amber-800 text-white border-amber-800 hover:bg-amber-950"
                  : "bg-transparent border-black text-[#1A1A1A] hover:bg-black hover:text-white"
              }`}
            >
              {isAdmin ? (
                <>
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Lihat Toko</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Admin Portal</span>
                </>
              )}
            </button>

            {/* Shopping Cart Trigger - Minimal styled with number */}
            {!isAdmin && (
              <button
                id="cart-trigger-btn"
                onClick={onOpenCart}
                className="relative flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold py-2 px-3 border border-gray-200 hover:border-black transition-all cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cart</span>
                <span className="font-mono text-xs text-amber-800">({cartCount})</span>
              </button>
            )}
          </div>
        </div>
        
        {/* Mobile Search bar */}
        {!isAdmin && (
          <div className="md:hidden pb-4 px-1">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                id="search-input-mobile"
                type="text"
                placeholder="Cari maha karya..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-black/5 border-0 rounded-none text-xs focus:outline-none focus:bg-black/[0.08]"
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
