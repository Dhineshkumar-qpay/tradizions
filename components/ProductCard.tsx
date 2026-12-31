"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { API } from "@/service/api_service";
import { API_ROUTES, IMAGE_URL } from "@/routes/api_routes";
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";

const translations: Record<string, any> = {
  EN: en,
  TA: ta,
  HI: hi,
};

const getImageUrl = (imagePath: string) => {
  if (!imagePath) return "/placeholder.png";
  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://") ||
    imagePath.startsWith("data:")
  ) {
    return imagePath;
  }
  const cleanedBase = IMAGE_URL.endsWith("/") ? IMAGE_URL.slice(0, -1) : IMAGE_URL;
  const cleanedPath = imagePath.startsWith("/")
    ? imagePath.slice(1)
    : imagePath;
  return `${cleanedBase}/${cleanedPath}`;
};

export default function ProductCard({
  product,
  isVisible = true,
  delay = 0,
  onClick,
  compact = false,
}: {
  product: any;
  isVisible?: boolean;
  delay?: number;
  onClick?: () => void;
  compact?: boolean;
}) {
  const id = product.productid !== undefined ? product.productid : product.id;
  const name = product.productname || product.name;
  const price = product.sellingprice || product.price || 0;
  const originalPrice =
    product.price !== undefined &&
      product.sellingprice !== undefined &&
      product.price > product.sellingprice
      ? product.price
      : product.originalPrice || null;
  const image = product.productimage
    ? getImageUrl(product.productimage)
    : product.image
      ? getImageUrl(product.image)
      : "/placeholder.png";

  const [isAdding, setIsAdding] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [lang, setLang] = useState("EN");
  const [t, setT] = useState<any>(en);

  useEffect(() => {
    const savedLang = localStorage.getItem("selectedLang") || "EN";
    setLang(savedLang);
    setT(translations[savedLang] || en);

    const handleLangChange = () => {
      const newLang = localStorage.getItem("selectedLang") || "EN";
      setLang(newLang);
      setT(translations[newLang] || en);
    };

    window.addEventListener("languageChange", handleLangChange);
    return () => window.removeEventListener("languageChange", handleLangChange);
  }, []);

  useEffect(() => {
    const fetchFav = async () => {
      if (localStorage.getItem("isLoggedIn") === "true") {
        try {
          const response = await API.post(API_ROUTES.GETFAVOURITE);
          if (response.status === 200) {
            const list = response.data?.data || [];
            const favIds = list.map((fav: any) => fav.productid);
            setIsFav(favIds.includes(id));
          }
        } catch (err) { }
      }
    };
    fetchFav();
    const handleUpdate = () => fetchFav();
    window.addEventListener("favoritesUpdated", handleUpdate);
    return () => window.removeEventListener("favoritesUpdated", handleUpdate);
  }, [id]);

  const handleActionWithLogin = (action: () => void) => {
    if (localStorage.getItem("isLoggedIn") !== "true") {
      window.dispatchEvent(new Event("openLoginSidebar"));
      const handleLoginSuccess = () => {
        action();
        window.removeEventListener("loginSuccess", handleLoginSuccess);
      };
      window.addEventListener("loginSuccess", handleLoginSuccess);
    } else {
      action();
    }
  };

  const isGiftOrPooja =
    product.categoryid === 5 ||
    product.itemtype === "gift" ||
    (product.category && product.category.toLowerCase().includes("gift"));
  const detailUrl = isGiftOrPooja
    ? `/gift-detail/${id}?productid=${id}&bid=${product.bid || 1}`
    : `/product-detail/${id}?productid=${id}&bid=${product.bid || 1}`;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if ((product.availablestock ?? 0) <= 0 || isAdding) return;
    handleActionWithLogin(async () => {
      setIsAdding(true);
      try {
        const response = await API.post(API_ROUTES.ADDTOCART, {
          bid: product.bid || 2,
          productid: product.itemtype === "gift" ? null : id,
          giftid: product.itemtype === "gift" ? id : null,
          quantity: 1,
          itemtype: product.itemtype || "product",
        });
        if (response.status === 200) {
          window.dispatchEvent(new Event("cartUpdated"));
        } else {
          alert("Failed to add product to cart. Please try again.");
        }
      } catch (err: any) {
        console.error("Error adding to cart:", err);
        alert(
          err?.response?.data?.message ||
          "An error occurred while adding to cart.",
        );
      } finally {
        setIsAdding(false);
      }
    });
  };

  return (
    <Link
      href={detailUrl}
      onClick={onClick}
      className={`group relative flex flex-col h-full bg-white rounded-2xl border border-stone-200/90 shadow-xs hover:shadow-md transition-all duration-300 animate-fade-in ${compact ? "p-2.5 rounded-xl" : "p-3.5 sm:p-4"
        }`}
      style={{ transitionDelay: isVisible ? `${delay}ms` : "0ms" }}
    >
      {/* Image Container */}
      <div
        className={`relative w-full overflow-hidden bg-[#FAF8F5] flex items-center justify-center ${compact ? "h-24 rounded-lg" : "aspect-square rounded-xl"
          }`}
      >
        <img
          src={image}
          alt={name}
          className={`h-full w-full object-contain transition-transform duration-500 group-hover:scale-105 ${compact ? "p-2" : "p-3 sm:p-4"
            } ${(product.availablestock ?? 0) <= 0 ? "grayscale opacity-60" : ""}`}
        />

        {(product.availablestock ?? 0) <= 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[2px] z-10">
            <span className="bg-gray-900 text-white text-[9px] font-bold px-2.5 py-1 tracking-widest uppercase rounded shadow-sm">
              {t.navbar?.out_of_stock || "Out Of Stock"}
            </span>
          </div>
        )}

        {/* Top Left Discount Badge */}
        {originalPrice && originalPrice > price && (
          <div
            className={`absolute z-20 bg-[var(--orange)] text-white font-bold shadow-sm tracking-wider rounded-md ${compact
              ? "top-1.5 left-1.5 text-[8px] px-1.5 py-0.5"
              : "top-2.5 left-2.5 text-[10px] px-2 py-0.5"
              }`}
          >
            -{Math.round(((originalPrice - price) / originalPrice) * 100)}%{" "}
            {t.navbar?.off || "OFF"}
          </div>
        )}

        {/* Top Right Favourite Button */}
        <div
          className={`absolute z-20 ${compact ? "top-1.5 right-1.5" : "top-2.5 right-2.5"}`}
        >
          <button
            type="button"
            aria-label="Toggle wishlist"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleActionWithLogin(async () => {
                if (id === undefined) return;
                try {
                  const response = await API.post(API_ROUTES.ADDFAVOURITE, {
                    productid: id,
                  });
                  if (response.status === 200) {
                    window.dispatchEvent(new Event("favoritesUpdated"));
                  }
                } catch (err) {
                  console.error("Error adding to wishlist:", err);
                }
              });
            }}
            className={`${compact ? "w-6 h-6" : "w-8 h-8"
              } bg-white/95 shadow-sm border flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer rounded-lg ${isFav
                ? "border-[var(--orange)] text-[var(--orange)]"
                : "border-stone-200 text-gray-400 hover:text-[var(--orange)] hover:border-[var(--orange)]"
              }`}
          >
            <Heart
              className={`${compact ? "w-3 h-3" : "w-3.5 h-3.5"} transition-colors ${isFav ? "fill-[var(--orange)] text-[var(--orange)]" : ""
                }`}
            />
          </button>
        </div>
      </div>

      {/* Centered Product Title */}
      <h3
        className={`text-center font-bold text-[var(--olive-dark)] group-hover:text-[var(--olive)] transition-colors duration-300 line-clamp-2 leading-snug ${compact ? "mt-2 text-xs" : "mt-4 text-[15px] sm:text-base px-1"
          }`}
      >
        {name}
      </h3>


      {/* Centered Price */}
      <div
        className={`flex items-baseline justify-center gap-2 ${compact ? "mt-1.5 mb-2" : "mt-3 mb-4"
          }`}
      >
        <span
          className={`font-extrabold text-[var(--olive-dark)] tabular-nums ${compact ? "text-sm" : "text-lg sm:text-xl"
            }`}
        >
          ₹{Number(price).toLocaleString("en-IN")}
        </span>
        {originalPrice && (
          <span className="text-xs text-stone-400 line-through font-medium tabular-nums">
            ₹{Number(originalPrice).toLocaleString("en-IN")}
          </span>
        )}
      </div>

      {/* Full-Width Rounded Pill Add to Cart Button */}
      <button
        type="button"
        disabled={isAdding || (product.availablestock ?? 0) <= 0}
        onClick={handleAddToCart}
        className={`mt-auto w-full rounded-full font-bold text-white transition-all duration-200 flex items-center justify-center gap-2 ${compact ? "py-1.5 text-[11px]" : "py-2.5 sm:py-3 text-sm"
          } ${(product.availablestock ?? 0) <= 0
            ? "bg-stone-300 text-stone-600 cursor-not-allowed"
            : "bg-[var(--olive)] hover:bg-[var(--olive-dark)] shadow-sm cursor-pointer active:scale-[0.98]"
          } disabled:opacity-70`}
      >
        {isAdding && (
          <span className="w-3.5 h-3.5 border-2 border-white/50 border-t-white rounded-full animate-spin shrink-0" />
        )}
        <span>
          {(product.availablestock ?? 0) <= 0
            ? t.sold_out || "Sold Out"
            : isAdding
              ? t.adding || "Adding..."
              : t.add_to_cart || "Add to cart"}
        </span>
      </button>
    </Link>
  );
}
