import React from "react";
import { Plus, ArchiveX, Eye, ArrowRight } from "lucide-react";
import { Product } from "../types";
import { formatRupiah } from "../utils/format";

interface ProductCardProps {
  product: Product;
  onAddToCart: (p: Product) => void;
  onViewProduct: (p: Product) => void;
}

export default function ProductCard({ product, onAddToCart, onViewProduct }: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div 
      id={`prod-card-${product.id}`}
      className="group bg-transparent flex flex-col h-full hover:translate-y-[-2px] transition-all duration-300"
    >
      {/* Product Image Panel with Editorial Aspect ratio (3/4) */}
      <div className="relative aspect-[3/4] w-full bg-[#F5F2ED] overflow-hidden border border-black/[0.05] shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 group-hover:scale-102 transition-all duration-700"
        />
        
        {/* Category Micro label */}
        <span className="absolute top-4 left-4 px-3 py-1.5 text-[9px] font-semibold tracking-[0.25em] uppercase bg-white text-black border border-black/5 shadow-sm">
          {product.category}
        </span>

        {/* View Details Floating Trigger */}
        <button
          id={`view-btn-${product.id}`}
          onClick={() => onViewProduct(product)}
          className="absolute inset-0 m-auto w-12 h-12 bg-white hover:bg-black hover:text-white text-black flex items-center justify-center opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-100 transition-all cursor-pointer shadow-md border border-neutral-200"
          title="Detail Karya"
        >
          <Eye className="w-5 h-5" />
        </button>

        {/* Stock Status indicator */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-[#F5F2ED]/60 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-black text-white text-[9px] uppercase tracking-widest py-1.5 px-4 font-bold border border-white/20">
              HABIS TERJUAL
            </span>
          </div>
        )}
      </div>

      {/* Product Details Section */}
      <div className="pt-4 flex-1 flex flex-col justify-between">
        <div className="space-y-1">
          <div className="flex justify-between items-start gap-2">
            <span 
              onClick={() => onViewProduct(product)}
              className="text-[15px] font-sans font-bold hover:text-amber-800 transition-colors uppercase tracking-wider cursor-pointer leading-tight line-clamp-1 block"
            >
              {product.name}
            </span>
            <span className="text-sm font-serif italic text-amber-900 font-medium shrink-0">
              {formatRupiah(product.price)}
            </span>
          </div>
          <p className="text-xs text-neutral-500 font-light line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Stock alerts and actionable Add-to-cart */}
        <div className="mt-4 pt-3 border-t border-black/[0.04] flex items-center justify-between gap-2">
          <div>
            {isOutOfStock ? (
              <span className="text-[10px] uppercase tracking-[0.15em] font-bold text-neutral-400">
                Stok Kosong
              </span>
            ) : isLowStock ? (
              <span className="text-[10px] uppercase tracking-[0.15em] font-bold text-amber-700 font-mono">
                Sisa {product.stock} Unit! Limited
              </span>
            ) : (
              <span className="text-[10px] uppercase tracking-[0.15em] font-medium text-neutral-500">
                Stok: {product.stock} Tersedia
              </span>
            )}
          </div>

          <button
            id={`add-cart-btn-${product.id}`}
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
            className={`flex items-center gap-1 px-3 py-1.5 text-[9px] uppercase tracking-[0.2em] font-bold border cursor-pointer transition-all ${
              isOutOfStock
                ? "border-neutral-200 text-neutral-400 cursor-not-allowed"
                : "border-black bg-transparent text-[#1A1A1A] hover:bg-black hover:text-white"
            }`}
          >
            <span>Beli</span>
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
