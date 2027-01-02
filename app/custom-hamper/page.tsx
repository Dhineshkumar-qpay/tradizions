"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Minus,
  Search,
  Trash2,
  ChevronRight,
  Gift,
  Check,
  RotateCcw,
} from "lucide-react";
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

export default function CustomGiftBuilder() {
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [packagingOptions, setPackagingOptions] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [selectedItems, setSelectedItems] = useState<any[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<any | null>(null);
  const [greetingCard, setGreetingCard] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedLang, setSelectedLang] = useState("EN");

  useEffect(() => {
    const savedLang = localStorage.getItem("selectedLang");
    if (savedLang && translations[savedLang]) {
      setSelectedLang(savedLang);
    }

    const handleLangChange = () => {
      const lang = localStorage.getItem("selectedLang");
      if (lang && translations[lang]) {
        setSelectedLang(lang);
      }
    };

    window.addEventListener("languageChange", handleLangChange);
    return () => window.removeEventListener("languageChange", handleLangChange);
  }, []);

  const t = translations[selectedLang] || translations["EN"];

  useEffect(() => {
    const fetchGiftPacks = async () => {
      try {
        const response = await API.post(API_ROUTES.GETGIFTPACKS);
        if (response.data?.data) {
          const mapped = response.data.data.map((item: any) => ({
            id: item.giftpackid,
            name: item.giftpackname,
            price: item.giftpackprice || 0,
            tag: (item.price || 0) > 300 ? "PREMIUM" : "STANDARD",
            image: item.giftpackimage || "/placeholder.png",
            desc: item.description || "Beautiful gift pack for your beloved.",
            capacity: "Up to 5 items",
          }));
          setPackagingOptions(mapped);
        }
      } catch (error) {
        console.error("Error fetching gift packs:", error);
      }
    };
    fetchGiftPacks();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsSearching(true);
      try {
        const response = await API.post(API_ROUTES.GIFTPRODUCTS, { bid: 2 });
        if (response.data?.data) {
          setAllProducts(response.data.data);
        } else {
          setAllProducts([]);
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        setAllProducts([]);
      } finally {
        setIsSearching(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = search
    ? allProducts.filter((product) =>
      product.productname?.toLowerCase().includes(search.toLowerCase()),
    )
    : allProducts;

  const handleAddItem = (product: any) => {
    setSelectedItems((prev) => {
      const found = prev.find((i) => i.productid === product.productid);
      if (found)
        return prev.map((i) =>
          i.productid === product.productid ? { ...i, qty: i.qty + 1 } : i,
        );
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const handleRemoveItem = (productid: number) => {
    setSelectedItems((prev) =>
      prev
        .map((i) =>
          i.productid === productid ? { ...i, qty: Math.max(0, i.qty - 1) } : i,
        )
        .filter((i) => i.qty > 0),
    );
  };

  const handleDeleteItem = (productid: number) => {
    setSelectedItems((prev) => prev.filter((i) => i.productid !== productid));
  };

  const productsTotal = selectedItems.reduce(
    (a, i) => a + (i.sellingprice || i.price) * i.qty,
    0,
  );
  const packageTotal = selectedPackage?.price || 0;
  const personalizationTotal = greetingCard ? 50 : 0;
  const grandTotal = productsTotal + packageTotal + personalizationTotal;
  const totalQty = selectedItems.reduce((a, i) => a + i.qty, 0);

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

  const handleCompleteGift = () => {
    if (!selectedPackage || selectedItems.length === 0) return;

    handleActionWithLogin(async () => {
      setIsSubmitting(true);
      try {
        const payload = selectedItems.map((item) => ({
          giftpackid: selectedPackage.id,
          productid: item.productid,
          productname: item.productname,
          productimage: item.productimage,
          quantity: item.qty,
          sellingprice: item.sellingprice || item.price,
        }));

        const createResponse = await API.post(API_ROUTES.CREATECUSTOMGIFT, {
          products: payload,
        });

        if (createResponse.status === 200 || createResponse.status === 201) {
          const addToCartResponse = await API.post(API_ROUTES.ADDCUSTOMGIFTCART, {
            giftpackid: selectedPackage.id,
          });

          if (
            addToCartResponse.status === 200 ||
            addToCartResponse.status === 201
          ) {
            window.dispatchEvent(new Event("cartUpdated"));
            alert("Custom gift added to cart successfully!");
            setSelectedItems([]);
            setSelectedPackage(null);
            window.dispatchEvent(new Event("openCartSidebar"));
          }
        }
      } catch (error) {
        console.error("Error creating custom gift:", error);
        alert("Failed to create custom gift. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] selection:bg-[var(--olive)] selection:text-white py-8 md:py-12 pb-24">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        {/* Compact Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-medium text-stone-500 mb-5">
          <Link href="/" className="hover:text-stone-900 transition-colors">
            {t.home || "Home"}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-stone-800 font-semibold">
            {t.custom_gift?.title || "Custom Gift Hampers"}
          </span>
        </div>

        {/* Top Hamper Options & Overview Card */}
        <div className="bg-white border border-stone-200/90 border-l-[3px] border-l-[var(--olive-dark)] rounded-[2px] p-5 sm:p-6 mb-8 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[var(--orange-dark)]">
                <Gift className="w-3.5 h-3.5" />
                <span>{t.custom_gift?.title || "Custom Gift Hampers"}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
                {t.custom_gift?.subtitle || "Build a thoughtfully curated gift hamper in 2 simple steps"}
              </h1>
              <p className="text-xs sm:text-[13px] text-stone-500 leading-relaxed">
                {t.custom_gift?.desc ||
                  "Pick natural millets, traditional snacks, and pair them with a keepsake vessel or optional greeting card."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setGreetingCard((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[2px] border text-xs font-semibold transition-colors cursor-pointer ${
                  greetingCard
                    ? "bg-[#F7F3E9] border-[#1C2520] text-[#1C2520]"
                    : "bg-white border-stone-200 text-stone-700 hover:border-stone-400"
                }`}
              >
                {greetingCard ? (
                  <Check className="w-3.5 h-3.5 text-[var(--olive-dark)]" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                <span>
                  {t.custom_gift?.card_addition || "Greeting Card"} (+₹50)
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById("vessel-selection")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] border border-stone-200 bg-white hover:border-stone-400 text-xs font-semibold text-stone-700 transition-colors cursor-pointer"
              >
                <span>
                  {selectedPackage
                    ? `${t.custom_gift?.vessel || "Vessel"}: ${selectedPackage.name}`
                    : t.custom_gift?.choose_vessel || "Choose Vessel"}
                </span>
              </button>

              {(selectedItems.length > 0 || selectedPackage || greetingCard) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedItems([]);
                    setSelectedPackage(null);
                    setGreetingCard(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-stone-600 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.custom_gift?.reset || "Reset"}</span>
                </button>
              )}

              <Link
                href="/corporate-orders"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] bg-[#FAF8F4] border border-stone-200 hover:border-[var(--olive-dark)] text-xs font-semibold text-[var(--olive-dark)] transition-colors"
              >
                <span>{t.custom_gift?.bulk_orders || "Bulk Orders (25+)"}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* ── Left Column: Products List & Vessel Packaging Selection ── */}
          <div className="lg:col-span-8 space-y-10">
            {/* 1. Product Selection List */}
            <section>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2520] tracking-tight">
                    {t.custom_gift?.step2_title || "Select your hamper items"}
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-500 mt-1">
                    {t.custom_gift?.step2_desc ||
                      "Quantities are per hamper. Choose items to curate your custom gift box."}
                  </p>
                </div>

                <div className="relative w-full sm:w-56 shrink-0">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder={t.custom_gift?.search || "Search items..."}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-[4px] pl-9 pr-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 outline-none focus:border-[var(--olive-dark)] transition-colors"
                  />
                </div>
              </div>

              {isSearching ? (
                <div className="bg-white border border-stone-200/80 py-16 flex justify-center">
                  <div className="h-8 w-8 animate-spin border-3 border-stone-200 border-t-[var(--olive-dark)] rounded-full" />
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-white border border-stone-200/80 py-12 px-6 text-center text-sm text-stone-500">
                  {t.custom_gift?.no_products || "No matching hamper products found."}
                </div>
              ) : (
                <div className="bg-white border border-stone-200/80 divide-y divide-stone-200/70 rounded-[2px] overflow-hidden">
                  {filteredProducts.map((product, idx) => {
                    const qty =
                      selectedItems.find((i) => i.productid === product.productid)
                        ?.qty || 0;
                    const price = product.sellingprice || product.price || 0;
                    const imgSrc = product.productimage?.includes("http")
                      ? product.productimage
                      : product.productimage
                        ? IMAGE_URL + product.productimage
                        : "/placeholder.png";

                    return (
                      <div
                        key={product.productid || idx}
                        className={`px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 transition-colors ${qty > 0
                          ? "bg-[#F7F3E9]"
                          : "bg-white hover:bg-[#FAF8F4]"
                          }`}
                      >
                        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                          <div className="w-11 h-11 rounded-full overflow-hidden border border-stone-200/80 bg-stone-50 shrink-0">
                            <img
                              src={imgSrc}
                              alt={product.productname}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#1C2520] truncate">
                              {product.productname}
                            </p>
                            <p className="text-xs text-stone-500 mt-0.5 tabular-nums">
                              ₹{Number(price).toLocaleString("en-IN")}{" "}
                              {t.custom_gift?.per_pack || "per pack"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(product.productid)}
                            disabled={qty === 0}
                            aria-label={`Decrease ${product.productname}`}
                            className="w-8 h-8 sm:w-9 sm:h-9 bg-white border border-stone-200 hover:border-stone-400 text-stone-800 flex items-center justify-center rounded-[2px] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>

                          <span className="w-6 text-center text-sm font-semibold text-[#1C2520] tabular-nums">
                            {qty}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleAddItem(product)}
                            aria-label={`Increase ${product.productname}`}
                            className="w-8 h-8 sm:w-9 sm:h-9 bg-[var(--olive-dark)] hover:bg-[var(--olive)] text-white flex items-center justify-center rounded-[2px] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 2. Select the Vessel / Packaging (with Images) */}
            <section id="vessel-selection">
              <h2 className="text-xl sm:text-2xl font-bold text-[#1C2520] tracking-tight mb-4">
                {t.custom_gift?.step1_title || "Select the Vessel"}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {packagingOptions.map((pkg) => {
                  const active = selectedPackage?.id === pkg.id;
                  const pkgImage = pkg.image.includes("http")
                    ? pkg.image
                    : IMAGE_URL + pkg.image;

                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPackage(pkg)}
                      className={`p-3.5 rounded-[2px] flex items-center gap-3.5 text-left transition-all cursor-pointer ${active
                        ? "border-[1.5px] border-[#1C2520] bg-[#F7F3E9]"
                        : "border border-stone-200 bg-white hover:border-stone-400"
                        }`}
                    >
                      <div className="w-14 h-14 rounded-md overflow-hidden border border-stone-200/80 bg-stone-50 shrink-0">
                        <img
                          src={pkgImage}
                          alt={pkg.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#1C2520] leading-snug line-clamp-2">
                          {pkg.name}
                        </p>
                        <p className="text-xs text-stone-500 mt-1 tabular-nums">
                          ₹{Number(pkg.price).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* ── Right Column: Sticky Order Estimate Card ── */}
          <div className="lg:col-span-4">
            <div className="sticky top-36 bg-white border border-stone-200/90 border-t-[3px] border-t-[var(--gold)] p-6 shadow-2xs">
              <h3 className="text-xl font-bold text-[#1C2520] mb-5">
                {t.custom_gift?.order_summary || "Order summary"}
              </h3>

              {selectedItems.length === 0 && !selectedPackage ? (
                <p className="text-xs text-stone-400 py-4 border-y border-stone-100">
                  {t.custom_gift?.empty_summary ||
                    "Select hamper items and a vessel to preview your custom gift."}
                </p>
              ) : (
                <div className="space-y-2.5 text-xs sm:text-[13px] text-stone-700">
                  {selectedItems.map((item) => (
                    <div
                      key={item.productid}
                      className="flex items-start justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="truncate font-medium text-stone-800">
                          {item.productname} × {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.productid)}
                          aria-label={`Remove ${item.productname}`}
                          className="text-stone-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="tabular-nums text-stone-900 shrink-0">
                        ₹
                        {Number(
                          (item.sellingprice || item.price) * item.qty,
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}

                  {selectedPackage && (
                    <div className="flex items-start justify-between gap-3 pt-1">
                      <span className="truncate font-medium text-stone-800">
                        {selectedPackage.name}
                      </span>
                      <span className="tabular-nums text-stone-900 shrink-0">
                        ₹{Number(selectedPackage.price).toLocaleString("en-IN")}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Greeting card toggle */}
              <label className="mt-4 pt-3.5 border-t border-stone-200/80 flex items-center justify-between text-xs text-stone-600 cursor-pointer select-none">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={greetingCard}
                    onChange={(e) => setGreetingCard(e.target.checked)}
                    className="w-3.5 h-3.5 accent-[var(--olive-dark)] rounded cursor-pointer"
                  />
                  <span>{t.custom_gift?.card_addition || "Greeting Card"}</span>
                </span>
                <span className="tabular-nums font-medium text-stone-800">
                  +₹50
                </span>
              </label>

              {/* Subtotal Row */}
              <div className="mt-3.5 pt-3.5 border-t border-stone-200 flex items-center justify-between text-xs sm:text-[13px] font-semibold text-[#1C2520]">
                <span>
                  {t.custom_gift?.subtotal || "Per hamper"} ({totalQty}{" "}
                  {t.custom_gift?.items || "items"})
                </span>
                <span className="tabular-nums">
                  ₹{Number(grandTotal).toLocaleString("en-IN")}
                </span>
              </div>

              {/* Total Row */}
              <div className="mt-4 mb-5 pt-3 border-t border-stone-100 flex items-baseline justify-between">
                <span className="text-xs text-stone-500">
                  {t.custom_gift?.total || "Total"}
                </span>
                <span className="text-2xl font-bold text-[#1C2520] tabular-nums">
                  ₹{Number(grandTotal).toLocaleString("en-IN")}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCompleteGift}
                disabled={
                  selectedItems.length === 0 || !selectedPackage || isSubmitting
                }
                className="w-full py-3.5 bg-[var(--olive-dark)] hover:bg-[var(--olive)] text-white text-xs font-bold tracking-wider rounded-[2px] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>{t.custom_gift?.processing || "Processing..."}</span>
                  </>
                ) : (
                  <span>{t.custom_gift?.complete_gift || "Add to Cart"}</span>
                )}
              </button>

              <p className="text-center text-[11px] text-stone-400 mt-3">
                {!selectedPackage
                  ? t.custom_gift?.select_vessel_note ||
                    "Select a vessel to continue"
                  : selectedItems.length === 0
                    ? t.custom_gift?.select_item_note ||
                      "Select at least 1 product"
                    : t.custom_gift?.shipping_note ||
                      "Complimentary shipping on orders above ₹999"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
