"use client";
import Link from "next/link";
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  X,
  ShoppingBag,
  Sparkles,
  Gift,
  Truck,
  Check,
  Lock,
  ChevronDown,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";
import { API } from "@/service/api_service";
import { API_ROUTES, IMAGE_URL } from "@/routes/api_routes";
import { Cart } from "@/models/cart_model";

const translations: Record<string, any> = {
  EN: en,
  TA: ta,
  HI: hi,
};

export default function CartSidebar() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    const handleClose = () => setIsOpen(false);
    window.addEventListener("openCartSidebar", handleOpen);
    window.addEventListener("closeCartSidebar", handleClose);
    return () => {
      window.removeEventListener("openCartSidebar", handleOpen);
      window.removeEventListener("closeCartSidebar", handleClose);
    };
  }, []);
  const [selectedLang, setSelectedLang] = useState("EN");
  const t = translations[selectedLang] || translations["EN"];
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [selectedAddon, setSelectedAddon] = useState("none");
  const router = useRouter();
  const [expandedGifts, setExpandedGifts] = useState<number[]>([]);

  const toggleGiftExpansion = (cartid: number) => {
    setExpandedGifts((prev) =>
      prev.includes(cartid)
        ? prev.filter((id) => id !== cartid)
        : [...prev, cartid],
    );
  };

  const [globalGiftCards, setGlobalGiftCards] = useState<any[]>([]);
  const [cartItems, setCartItems] = useState<Cart[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingCartId, setUpdatingCartId] = useState<number | null>(null);
  const [isProceeding, setIsProceeding] = useState<boolean>(false);
  const [showMinimumQuantityAlert, setShowMinimumQuantityAlert] =
    useState(false);
  const [uploadingGiftForCartId, setUploadingGiftForCartId] = useState<
    number | null
  >(null);

  const handleUploadGiftCard = async (
    event: React.ChangeEvent<HTMLInputElement>,
    cartId: number,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingGiftForCartId(cartId);
    try {
      const formData = new FormData();
      formData.append("cardimage", file);

      const response = await API.post(
        API_ROUTES.UPLOADGIFTCARDIMAGE,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (response.status === 200 && response.data?.data?.giftcardid) {
        const newCardId = response.data.data.giftcardid;
        const newCardImage = response.data.data.cardimage;

        setGlobalGiftCards((prev) => [
          {
            giftcardid: newCardId,
            cardname: "Your Custom Card",
            cardimage: newCardImage,
            status: "active",
          },
          ...prev,
        ]);

        updateGiftCard(cartId, newCardId);
      } else {
        alert("Failed to upload gift card.");
      }
    } catch (err: any) {
      console.error("Error uploading gift card:", err);
      alert(err?.response?.data?.message || "An error occurred during upload.");
    } finally {
      setUploadingGiftForCartId(null);
      event.target.value = "";
    }
  };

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

  const fetchCart = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      if (localStorage.getItem("isLoggedIn") === "true") {
        const response = await API.post(API_ROUTES.GETCART);
        if (response.status === 200) {
          const cartData = response.data?.data?.cart || [];
          setCartItems(cartData);
          setTotalAmount(response.data?.data?.totalamount || 0);

          const initialMessages: Record<
            number,
            { message: string; from: string; to: string }
          > = {};
          const initialExpanded: number[] = [];

          cartData.forEach((item: any) => {
            if (item.giftmessage || item.sendername) {
              initialMessages[item.cartid] = {
                message: item.giftmessage || "",
                from: item.sendername || "",
                to: "",
              };
            }
            if (item.giftcardid && item.giftcardid > 0) {
              initialExpanded.push(item.cartid);
            }
          });

          setGiftMessages((prev) => ({ ...prev, ...initialMessages }));
          setExpandedGifts((prev) => {
            const newExpanded = [...prev];
            initialExpanded.forEach((id) => {
              if (!newExpanded.includes(id)) newExpanded.push(id);
            });
            return newExpanded;
          });
        }
      } else {
        setCartItems([]);
        setTotalAmount(0);
      }
    } catch (err) {
      console.error("Error fetching cart:", err);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
    const handleCartUpdate = () => fetchCart(true);
    window.addEventListener("cartUpdated", handleCartUpdate);
    return () => window.removeEventListener("cartUpdated", handleCartUpdate);
  }, []);

  useEffect(() => {
    const fetchGlobalGiftCards = async () => {
      try {
        const response = await API.post(API_ROUTES.GIFT_CARDS);
        if (response.status === 200 && response.data?.data) {
          setGlobalGiftCards(response.data.data);
        }
      } catch (err) {
        console.error("Error fetching gift cards:", err);
      }
    };
    fetchGlobalGiftCards();
  }, []);

  const updateQuantity = async (
    cartid: number,
    currentQty: number,
    delta: number,
  ) => {
    const newQty = currentQty + delta;
    if (newQty > 10) {
      alert("Maximum quantity allowed per product is 10.");
      return;
    }

    // Optimistic Update
    setCartItems((prev) => {
      const updated = prev.map((item) => {
        if (item.cartid === cartid) {
          let price = 0;
          if (item.itemtype === "customgift") {
            price = (item.totalprice ?? 0) / (item.quantity || 1);
          } else {
            price =
              (item.sellingprice ?? 0) > 0
                ? (item.sellingprice ?? 0)
                : (item.price ?? 0);
          }
          if (newQty <= 0) {
            setTotalAmount((t) => Math.max(0, t - price * currentQty));
          } else {
            setTotalAmount((t) => Math.max(0, t + price * delta));
          }
          return { ...item, quantity: newQty };
        }
        return item;
      });
      return newQty <= 0 ? updated.filter((i) => i.cartid !== cartid) : updated;
    });

    setUpdatingCartId(cartid);
    try {
      if (newQty <= 0) {
        const itemToRemove = cartItems.find((i) => i.cartid === cartid);
        const giftpackid =
          itemToRemove?.itemtype === "customgift"
            ? itemToRemove.giftpackid || 0
            : 0;
        const response = await API.post(API_ROUTES.REMOVECART, {
          cartid: cartid,
          giftpackid: giftpackid,
        });
        if (response.status === 200) {
          window.dispatchEvent(new Event("cartUpdated"));
        }
      } else {
        const response = await API.post(API_ROUTES.UPDATEQUANTITY, {
          cartid: cartid,
          quantity: newQty,
        });
        if (response.status === 200) {
          window.dispatchEvent(new Event("cartUpdated"));
        }
      }
    } catch (err) {
      console.error("Error updating/removing quantity:", err);
      fetchCart(true); // Revert optimistic update on failure
    } finally {
      setUpdatingCartId(null);
    }
  };

  const updateGiftCard = async (cartid: number, giftcardid: number) => {
    // Optimistic update
    setCartItems((prev) =>
      prev.map((item) =>
        item.cartid === cartid ? { ...item, giftcardid } : item,
      ),
    );

    setUpdatingCartId(cartid);
    try {
      const response = await API.post(API_ROUTES.UPDATEGIFTCARD, {
        cartid: cartid,
        giftcardid: giftcardid,
      });
      if (response.status === 200) {
        window.dispatchEvent(new Event("cartUpdated"));
      }
    } catch (err) {
      console.error("Error updating gift card:", err);
      fetchCart(true); // Revert optimistic update on failure
    } finally {
      setUpdatingCartId(null);
    }
  };

  const [giftMessages, setGiftMessages] = useState<
    Record<number, { message: string; from: string; to: string }>
  >({});
  const [giftWraps, setGiftWraps] = useState<Record<number, boolean>>({});
  const [hidePrices, setHidePrices] = useState<Record<number, boolean>>({});

  const handleMessageChange = (
    cartid: number,
    field: string,
    value: string,
  ) => {
    setGiftMessages((prev) => ({
      ...prev,
      [cartid]: {
        ...(prev[cartid] || { message: "", from: "", to: "" }),
        [field]: value,
      },
    }));
  };

  const totalGiftWrapCharges =
    Object.values(giftWraps).filter(Boolean).length * 50;
  const deliveryCharges = 0; // Free Shipping
  const totalGiftCharges = totalGiftWrapCharges;

  const grandTotal = totalAmount;

  const freeShippingThreshold = 999;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - totalAmount);
  const freeShippingProgress = Math.min(
    100,
    Math.round((totalAmount / freeShippingThreshold) * 100),
  );

  return (
    <div>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/45 backdrop-blur-[2px] z-[80] transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {showMinimumQuantityAlert && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-5 backdrop-blur-sm"
          role="presentation"
          onClick={() => setShowMinimumQuantityAlert(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="minimum-quantity-alert-title"
            aria-describedby="minimum-quantity-alert-message"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-50 text-[var(--orange)]">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h3
                  id="minimum-quantity-alert-title"
                  className="text-lg font-extrabold tracking-tight text-gray-900"
                >
                  Minimum order quantity
                </h3>
                <p
                  id="minimum-quantity-alert-message"
                  className="mt-2 text-sm leading-relaxed text-gray-500"
                >
                  Please add at least two products or increase the quantity to
                  two before proceeding.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close alert"
                onClick={() => setShowMinimumQuantityAlert(false)}
                className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-gray-400 transition-colors hover:bg-stone-50 hover:text-gray-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowMinimumQuantityAlert(false)}
              className="mt-6 w-full rounded-xl bg-[var(--olive-dark)] py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-[var(--olive)] transition-colors cursor-pointer"
            >
              Okay
            </button>
          </div>
        </div>
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[460px] bg-[#FAF8F5] z-[90] shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] transform ${isOpen ? "translate-x-0" : "translate-x-full"
          } flex flex-col border-l border-stone-200`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-stone-200/80 bg-white shrink-0 z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--olive)]/10 border border-[var(--olive)]/15 text-[var(--olive-dark)] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-[#1B1917] tracking-tight">
                  {t.cart_sidebar?.your_cart || "Your Cart"}
                </h2>
                <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-[var(--olive-dark)] text-white text-[11px] font-bold">
                  {cartItems.length}
                </span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                {cartItems.length}{" "}
                {cartItems.length === 1
                  ? t.cart_sidebar?.item || "Item"
                  : t.cart_sidebar?.items_upper || "Items"}{" "}
                {t.cart_sidebar?.selected || "Selected"}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setIsOpen(false)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-stone-50 border border-stone-200 text-stone-500 hover:text-[var(--olive-dark)] hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Progress Strip */}
        {cartItems.length > 0 && (
          <div className="px-5 sm:px-6 py-2.5 bg-[#F4EFE4] border-b border-stone-200/80 shrink-0">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--olive-dark)] mb-1.5">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[var(--orange)] shrink-0" />
                {remainingForFreeShipping <= 0 ? (
                  <span>You&apos;ve unlocked <strong>FREE Delivery</strong></span>
                ) : (
                  <span>
                    Add <strong>₹{remainingForFreeShipping.toLocaleString("en-IN")}</strong> more for free delivery
                  </span>
                )}
              </span>
              <span className="text-[10px] font-bold text-[var(--olive)] tabular-nums">
                {freeShippingProgress}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white overflow-hidden border border-stone-200/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--orange)] to-[var(--olive)] transition-all duration-500"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
          <div className="p-4 sm:p-5 w-full">
            {isLoading ? (
              <div className="bg-white rounded-2xl border border-stone-200 h-64 flex items-center justify-center shadow-xs">
                <div className="w-9 h-9 border-[3px] border-stone-200 border-t-[var(--olive)] rounded-full animate-spin" />
              </div>
            ) : cartItems.length === 0 ? (
              <div className="w-full bg-white border border-stone-200/90 rounded-2xl shadow-xs py-16 flex flex-col items-center justify-center text-center px-8 mt-2">
                <div className="w-16 h-16 bg-[#FAF8F5] rounded-2xl flex items-center justify-center text-[var(--olive)] mb-5 border border-stone-200/80">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-[#1B1917] tracking-tight mb-2">
                  {t.cart_sidebar?.cart_empty || "Your cart is empty"}
                </h3>
                <p className="text-stone-500 text-xs sm:text-sm font-normal mb-7 max-w-xs leading-relaxed">
                  {t.cart_sidebar?.cart_empty_desc || "Add some items to your cart to see them here."}
                </p>
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--olive-dark)] px-7 py-3 text-xs font-bold uppercase tracking-widest text-white hover:bg-[var(--orange)] transition-colors shadow-sm"
                  onClick={() => setIsOpen(false)}
                >
                  <span>{t.cart_sidebar?.explore_shop || "Explore Shop"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5 w-full">
                {/* Item List */}
                <div className="w-full space-y-3.5">
                  {cartItems.map((item, index) => {
                    const isCustomGift = item.itemtype === "customgift";
                    let itemImage = "/placeholder.png";
                    let itemName = "";
                    let displayPrice = 0;
                    let originalPrice = 0;
                    let totalPrice = 0;
                    let hasDiscount = false;

                    if (isCustomGift) {
                      itemImage = item.giftpackimage
                        ? item.giftpackimage.startsWith("http")
                          ? item.giftpackimage
                          : `${IMAGE_URL || ""}${item.giftpackimage}`
                        : "/placeholder.png";
                      itemName = item.giftpackname || "Custom Gift Hamper";
                      totalPrice = item.totalprice ?? 0;
                      displayPrice =
                        (item.quantity ?? 0) > 0
                          ? totalPrice / (item.quantity ?? 1)
                          : totalPrice;
                      originalPrice = displayPrice;
                      hasDiscount = false;
                    } else {
                      itemImage = item.productimage
                        ? item.productimage.startsWith("http")
                          ? item.productimage
                          : `${IMAGE_URL || ""}${item.productimage}`
                        : "/placeholder.png";
                      itemName = item.productname || "";
                      displayPrice =
                        (item.sellingprice ?? 0) > 0
                          ? (item.sellingprice ?? 0)
                          : (item.price ?? 0);
                      originalPrice = item.price ?? 0;
                      totalPrice = displayPrice * (item.quantity ?? 0);
                      hasDiscount =
                        (item.sellingprice ?? 0) > 0 &&
                        item.sellingprice !== item.price;
                    }

                    const isUpdating = updatingCartId === item.cartid;
                    const isExpanded = expandedGifts.includes(item.cartid || 0);
                    const originalTotal = originalPrice * (item.quantity ?? 0);

                    return (
                      <div
                        key={`cart-item-${item.cartid || "new"}-${index}`}
                        className="bg-white border border-stone-200/90 rounded-2xl shadow-[0_2px_10px_rgba(18,48,45,0.03)] hover:border-stone-300 transition-all overflow-hidden group"
                      >
                        <div className="p-4 relative">
                          <div className="flex gap-3.5">
                            {/* Product Image */}
                            <div className="relative w-20 h-20 overflow-hidden bg-[#FAF8F5] rounded-xl shrink-0 border border-stone-200/70">
                              <img
                                src={itemImage}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                alt={itemName}
                              />
                              {item.itemtype === "gift" && (
                                <div className="absolute top-1 left-1 bg-[var(--olive-dark)] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-xs uppercase tracking-wider">
                                  {t.cart_sidebar?.gift || "Gift"}
                                </div>
                              )}
                            </div>

                            {/* Details */}
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div className="flex items-start justify-between gap-2.5">
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                    <span className="text-[10px] text-[var(--orange-dark)] font-bold tracking-wider uppercase">
                                      {item.categoryname || "Tradizions"}
                                    </span>
                                    {item.weight != null && item.unit && (
                                      <span className="px-1.5 py-0.5 rounded bg-stone-100 text-[10px] text-stone-600 font-semibold">
                                        {item.weight} {item.unit}
                                      </span>
                                    )}
                                  </div>
                                  <h3 className="text-sm font-bold text-[#1B1917] leading-snug line-clamp-2">
                                    {itemName}
                                  </h3>

                                  {isCustomGift &&
                                    item.products &&
                                    item.products.length > 0 && (
                                      <div className="mt-2.5 flex flex-col gap-2 bg-[#FAF8F5] p-3 rounded-xl border border-stone-200/70">
                                        <div className="flex justify-between items-center border-b border-stone-200/80 pb-1.5">
                                          <p className="text-[9px] font-bold text-stone-500 uppercase tracking-widest">
                                            {t.cart_sidebar?.included_items || "Included Items:"}
                                          </p>
                                          <p className="text-[10px] font-bold text-[var(--olive-dark)]">
                                            {t.cart_sidebar?.gift_pack_price || "Pack:"} ₹
                                            {item.giftpackprice || 0}
                                          </p>
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                          {item.products.map((p, idx) => (
                                            <div
                                              key={`nested-${p.productid}-${idx}`}
                                              className="flex items-center justify-between gap-2.5"
                                            >
                                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                                <div className="w-7 h-7 rounded-lg overflow-hidden border border-stone-200 shrink-0 bg-white">
                                                  <img
                                                    src={
                                                      p.productimage
                                                        ? p.productimage.startsWith("http")
                                                          ? p.productimage
                                                          : `${IMAGE_URL || ""}${p.productimage}`
                                                        : "/placeholder.png"
                                                    }
                                                    alt={p.productname || ""}
                                                    className="w-full h-full object-cover"
                                                  />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                  <p className="text-[11px] font-semibold text-gray-900 truncate">
                                                    {p.productname}
                                                  </p>
                                                  <p className="text-[9px] font-medium text-stone-500">
                                                    {t.cart_sidebar?.qty || "Qty:"} {p.quantity}
                                                  </p>
                                                </div>
                                              </div>
                                              <p className="text-[11px] font-bold text-gray-900 shrink-0 tabular-nums">
                                                ₹
                                                {(
                                                  p.totalprice ||
                                                  (p.sellingprice ?? 0) * (p.quantity ?? 1) ||
                                                  0
                                                ).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      item.cartid || 0,
                                      item.quantity ?? 0,
                                      -(item.quantity ?? 0),
                                    )
                                  }
                                  className="shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                  title="Remove item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="flex flex-row items-end justify-between mt-3 pt-2 border-t border-stone-100 gap-2">
                                <div>
                                  {(item.quantity ?? 1) > 1 && (
                                    <p className="text-[11px] font-semibold text-[var(--olive)] mb-0.5 tabular-nums">
                                      ₹
                                      {(totalPrice / (item.quantity ?? 1)).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{" "}
                                      &times; {item.quantity}
                                    </p>
                                  )}
                                  <p className="text-sm sm:text-base font-extrabold text-[#1B1917] tracking-tight tabular-nums">
                                    ₹{totalPrice.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </p>
                                  {hasDiscount && (
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                      <p className="text-[10px] text-stone-400 font-semibold line-through tabular-nums">
                                        ₹
                                        {originalTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                      </p>
                                      <span className="text-[9px] font-bold text-white bg-[var(--orange)] px-1.5 py-0.5 rounded uppercase tracking-wider">
                                        {t.cart_sidebar?.save || "SAVE"} ₹
                                        {(originalTotal - totalPrice).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                                      </span>
                                    </div>
                                  )}
                                </div>

                                {/* Pill Quantity stepper */}
                                <div className="flex items-center bg-[#FAF8F5] rounded-full border border-stone-200 overflow-hidden shrink-0 h-8 shadow-2xs">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(
                                        item.cartid || 0,
                                        item.quantity || 0,
                                        -1,
                                      )
                                    }
                                    disabled={
                                      isUpdating || (item.quantity ?? 0) <= 1
                                    }
                                    className="w-8 h-full flex items-center justify-center hover:bg-white transition-colors text-[var(--olive-dark)] disabled:opacity-30 cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <div className="w-7 text-center text-xs font-bold text-[#1B1917] tabular-nums">
                                    {isUpdating ? (
                                      <div className="w-2.5 h-2.5 border-2 border-stone-300 border-t-[var(--olive)] rounded-full animate-spin mx-auto" />
                                    ) : (
                                      item.quantity
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateQuantity(
                                        item.cartid || 0,
                                        item.quantity ?? 0,
                                        1,
                                      )
                                    }
                                    disabled={
                                      isUpdating || (item.quantity ?? 0) >= 10
                                    }
                                    className="w-8 h-full flex items-center justify-center hover:bg-white transition-colors text-[var(--olive-dark)] disabled:opacity-30 cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Gift Card Accordion */}
                        {item.itemtype === "gift" &&
                          globalGiftCards.length > 0 && (
                            <div className="border-t border-stone-100 bg-[#FAF8F5]">
                              <button
                                type="button"
                                onClick={() =>
                                  toggleGiftExpansion(item.cartid || 0)
                                }
                                className="w-full px-4 py-3 flex items-center justify-between hover:bg-stone-100/70 transition-colors group/gift cursor-pointer"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-[var(--olive)] text-white flex items-center justify-center shadow-2xs">
                                    <Gift className="w-4 h-4" />
                                  </div>
                                  <div className="text-left">
                                    <p className="text-[10px] font-bold text-[#1B1917] uppercase tracking-widest mb-0.5">
                                      {t.cart_sidebar?.personalize_gift || "Personalize Gift"}
                                    </p>
                                    {item.giftcardid && item.giftcardid > 0 ? (
                                      <p className="text-[10px] text-[var(--olive)] font-bold flex items-center gap-1">
                                        <Sparkles className="w-3 h-3" />
                                        {globalGiftCards.find(
                                          (gc) =>
                                            gc.giftcardid === item.giftcardid,
                                        )?.cardname || (t.cart_sidebar?.card_selected || "Card Selected")}
                                      </p>
                                    ) : (
                                      <p className="text-[10px] text-stone-500 font-medium">
                                        {t.cart_sidebar?.add_custom_card || "Add custom card & message"}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div
                                  className={`w-6 h-6 rounded-md bg-white border border-stone-200 flex items-center justify-center transition-all duration-300 ${isExpanded ? "rotate-180 border-[var(--olive)] text-[var(--olive)]" : "text-stone-400 group-hover/gift:border-stone-300"}`}
                                >
                                  <ChevronDown className="w-3 h-3" />
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="px-4 pb-4 pt-2 space-y-4 relative border-t border-stone-200/60">
                                  {isUpdating && (
                                    <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                                      <div className="w-8 h-8 border-2 border-stone-200 border-t-[var(--olive)] rounded-full animate-spin" />
                                    </div>
                                  )}

                                  {/* Card thumbnails */}
                                  <div>
                                    <h4 className="text-[9px] font-bold text-stone-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                      <span className="w-4 h-4 rounded-full bg-[var(--olive)]/15 text-[var(--olive-dark)] flex items-center justify-center text-[9px] font-bold">1</span>
                                      {t.cart_sidebar?.choose_card || "Choose a Card"}
                                    </h4>
                                    <div className="flex flex-row flex-nowrap gap-3 overflow-x-auto pb-2 w-full snap-x scroll-smooth custom-scrollbar">
                                      <label className="shrink-0 cursor-pointer snap-start">
                                        <input
                                          type="radio"
                                          name={`gift-${item.cartid || index}`}
                                          className="peer hidden"
                                          checked={
                                            !item.giftcardid ||
                                            item.giftcardid === 0
                                          }
                                          onChange={() =>
                                            updateGiftCard(item.cartid || 0, 0)
                                          }
                                        />
                                        <div className="w-24 h-16 rounded-lg border border-stone-200 bg-white flex flex-col items-center justify-center gap-1 transition-all peer-checked:border-[var(--olive)] peer-checked:bg-[var(--olive)]/5 peer-checked:shadow-xs hover:border-stone-300">
                                          <X className="w-4 h-4 text-stone-400" />
                                          <p className="text-[9px] font-bold text-stone-500 uppercase tracking-wider">
                                            {t.cart_sidebar?.no_card || "No Card"}
                                          </p>
                                        </div>
                                      </label>

                                      {/* Upload Your Own */}
                                      <label className="shrink-0 cursor-pointer snap-start group/upload relative flex flex-col items-center justify-center gap-1 w-24 h-16 rounded-lg border border-dashed border-stone-300 bg-white hover:border-[var(--orange)] hover:bg-[var(--orange)]/5 transition-all text-center">
                                        <input
                                          type="file"
                                          accept="image/*"
                                          className="hidden"
                                          disabled={
                                            uploadingGiftForCartId ===
                                            item.cartid
                                          }
                                          onChange={(e) =>
                                            handleUploadGiftCard(
                                              e,
                                              item.cartid || 0,
                                            )
                                          }
                                        />
                                        {uploadingGiftForCartId ===
                                          item.cartid ? (
                                          <div className="w-4 h-4 border-2 border-stone-300 border-t-[var(--orange)] rounded-full animate-spin" />
                                        ) : (
                                          <Upload className="w-4 h-4 text-stone-400 group-hover/upload:text-[var(--orange)] transition-colors" />
                                        )}
                                        <p className="text-[9px] font-bold text-stone-500 uppercase tracking-wider group-hover/upload:text-[var(--orange)]">
                                          {t.cart_sidebar?.upload_custom || "Custom"}
                                        </p>
                                      </label>

                                      {globalGiftCards.map(
                                        (gc: any, gcIdx: number) => (
                                          <label
                                            key={`gc-${gc.giftcardid}-${gcIdx}`}
                                            className="shrink-0 cursor-pointer snap-start"
                                          >
                                            <input
                                              type="radio"
                                              name={`gift-${item.cartid || index}`}
                                              className="peer hidden"
                                              checked={
                                                item.giftcardid ===
                                                gc.giftcardid
                                              }
                                              onChange={() =>
                                                updateGiftCard(
                                                  item.cartid || 0,
                                                  gc.giftcardid || 0,
                                                )
                                              }
                                            />
                                            <div className="w-24 h-16 rounded-lg border border-stone-200 overflow-hidden transition-all peer-checked:border-[var(--olive)] peer-checked:shadow-xs hover:border-stone-300 relative group/card">
                                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/card:opacity-100 peer-checked:opacity-0 transition-opacity flex items-center justify-center z-10">
                                                <p className="text-white text-[9px] font-bold uppercase tracking-wider">
                                                  {t.cart_sidebar?.select || "Select"}
                                                </p>
                                              </div>
                                              {item.giftcardid ===
                                                gc.giftcardid && (
                                                  <div className="absolute top-1 right-1 z-10 bg-[var(--olive)] rounded-sm p-0.5 shadow-xs">
                                                    <Check className="w-2.5 h-2.5 text-white" />
                                                  </div>
                                                )}
                                              <div className="h-[60%] bg-stone-100 w-full relative border-b border-stone-100">
                                                <img
                                                  src={
                                                    (
                                                      gc.cardimage || ""
                                                    ).startsWith("http")
                                                      ? gc.cardimage
                                                      : `${IMAGE_URL || ""}${gc.cardimage || ""}`
                                                  }
                                                  className="w-full h-full object-cover"
                                                  alt={gc.cardname || ""}
                                                />
                                              </div>
                                              <div className="h-[40%] px-1 py-1 bg-white flex items-center justify-center">
                                                <p className="text-[9px] font-bold text-gray-800 truncate w-full text-center">
                                                  {gc.cardname || ""}
                                                </p>
                                              </div>
                                            </div>
                                          </label>
                                        ),
                                      )}
                                    </div>
                                  </div>

                                  {/* Message + Sender fields */}
                                  <div>
                                    <h4 className="text-[9px] font-bold text-stone-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                      <span className="w-4 h-4 rounded-full bg-[var(--olive)]/15 text-[var(--olive-dark)] flex items-center justify-center text-[9px] font-bold">2</span>
                                      {t.cart_sidebar?.add_message || "Add Your Message"}
                                    </h4>
                                    <div className="space-y-2.5">
                                      <textarea
                                        value={
                                          giftMessages[item.cartid || 0]
                                            ?.message || ""
                                        }
                                        onChange={(e) =>
                                          handleMessageChange(
                                            item.cartid || 0,
                                            "message",
                                            e.target.value,
                                          )
                                        }
                                        className="w-full px-3 py-2 rounded-lg bg-white border border-stone-200 text-xs font-medium focus:border-[var(--olive)] outline-none transition-all resize-none h-16 placeholder:text-stone-400"
                                        placeholder={t.cart_sidebar?.message_placeholder || "Write a thoughtful message here..."}
                                      />
                                      <input
                                        type="text"
                                        value={
                                          giftMessages[item.cartid || 0]
                                            ?.from || ""
                                        }
                                        onChange={(e) =>
                                          handleMessageChange(
                                            item.cartid || 0,
                                            "from",
                                            e.target.value,
                                          )
                                        }
                                        className="w-full px-3 py-2 rounded-lg bg-white border border-stone-200 text-xs font-medium focus:border-[var(--olive)] outline-none transition-all placeholder:text-stone-400"
                                        placeholder={t.cart_sidebar?.sender_name || "Sender Name (From)"}
                                      />
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Order Summary & Checkout Footer */}
        {!isLoading && cartItems.length > 0 && (
          <div className="shrink-0 border-t border-stone-200 bg-white px-5 sm:px-6 py-4 shadow-[0_-10px_30px_rgba(18,48,45,0.06)] z-10">
            <div className="space-y-2 mb-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-500 font-medium">
                  {t.cart_sidebar?.subtotal || "Subtotal"} ({cartItems.length}{" "}
                  {t.cart_sidebar?.items_lower || "items"})
                </span>
                <span className="font-semibold text-gray-900 tabular-nums">
                  ₹{totalAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </span>
              </div>

              {cartItems.filter((i) => i.giftcardid).length > 0 && (
                <div className="flex justify-between items-center text-xs">
                  <span className="text-stone-500 font-medium">
                    {t.cart_sidebar?.gift_cards || "Gift Cards"}
                  </span>
                  <span className="font-semibold text-[var(--olive)]">
                    {t.cart_sidebar?.included || "Included"}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center pt-2 border-t border-dashed border-stone-200">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  {t.cart_sidebar?.grand_total || "Grand Total"}
                </span>
                <span className="text-xl font-extrabold text-[var(--olive-dark)] tracking-tight tabular-nums">
                  ₹{grandTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={isProceeding}
              onClick={async () => {
                if (cartItems.length > 0) {
                  const totalQuantity = cartItems.reduce(
                    (total, item) => total + (item.quantity ?? 0),
                    0,
                  );
                  if (totalQuantity < 2) {
                    setShowMinimumQuantityAlert(true);
                    return;
                  }

                  setIsProceeding(true);
                  try {
                    const updatePromises = cartItems
                      .filter(
                        (item) =>
                          item.itemtype === "gift" && item.giftcardid,
                      )
                      .map((item) =>
                        API.post(API_ROUTES.UPDATEGIFTCARD, {
                          cartid: item.cartid,
                          giftcardid: item.giftcardid,
                          giftmessage:
                            giftMessages[item.cartid || 0]?.message || "",
                          sendername:
                            giftMessages[item.cartid || 0]?.from || "",
                        }),
                      );
                    if (updatePromises.length > 0)
                      await Promise.all(updatePromises);
                    router.push("/checkout");
                  } catch (err) {
                    console.error(
                      "Error updating gift details before checkout:",
                      err,
                    );
                    router.push("/checkout");
                  } finally {
                    setIsProceeding(false);
                    setIsOpen(false);
                  }
                }
              }}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[var(--olive-dark)] hover:bg-[var(--orange)] text-white py-3.5 text-xs font-bold uppercase tracking-[0.16em] shadow-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {isProceeding ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>
                    {t.cart_sidebar?.proceed_to_checkout || "PROCEED TO CHECKOUT"}
                  </span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-4 pt-3 text-[10px] font-semibold text-stone-400">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--olive)]" />
                {t.cart_sidebar?.secure || "Secure"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[var(--orange)]" />
                {t.cart_sidebar?.best_price || "Best Price"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[var(--olive)]" />
                {t.cart_sidebar?.quality || "Quality"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
