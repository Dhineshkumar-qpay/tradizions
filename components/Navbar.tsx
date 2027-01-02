"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  ShoppingCart,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Leaf,
  Gift,
  Star,
  Zap,
  Coffee,
  User,
  LogOut,
  RotateCcw,
  Loader2,
  Check,
  Plus,
  Minus,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";
import { API } from "@/service/api_service";
import { API_ROUTES, IMAGE_URL } from "@/routes/api_routes";
import { ResponseModel, VerifyOTPModel } from "@/models/auth_model";

// Import language JSON files
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";
import ProductCard from "@/components/ProductCard";

const translations: Record<string, any> = {
  EN: en,
  TA: ta,
  HI: hi,
};

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileCatsOpen, setIsMobileCatsOpen] = useState(false);
  const [isMobileGiftingOpen, setIsMobileGiftingOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = async () => {
    if (
      typeof window !== "undefined" &&
      localStorage.getItem("isLoggedIn") === "true"
    ) {
      try {
        const response = await API.post(API_ROUTES.CARTCOUNT);
        if (response.status === 200) {
          setCartCount(response.data?.data || 0);
        }
      } catch (err) {
        console.error("Error fetching cart count:", err);
      }
    } else {
      setCartCount(0);
    }
  };

  useEffect(() => {
    fetchCartCount();
    window.addEventListener("cartUpdated", fetchCartCount);
    window.addEventListener("loginSuccess", fetchCartCount);
    return () => {
      window.removeEventListener("cartUpdated", fetchCartCount);
    };
  }, []);

  // Prevent body scroll when search is open
  useEffect(() => {
    if (isSearchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isSearchOpen]);

  // Search States & Logic
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await API.post(API_ROUTES.SEARCHPRODUCTS, {
          search: searchQuery,
        });
        if (response.status === 200 && response.data?.data) {
          setSuggestions(response.data.data);
        } else {
          setSuggestions([]);
        }
      } catch (error) {
        console.error("Error searching products:", error);
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Cart & Quantity States for Search Results
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addingToCartId, setAddingToCartId] = useState<string | number | null>(
    null,
  );

  const handleQuantityChange = (productId: string | number, delta: number) => {
    setQuantities((prev) => {
      const current = prev[productId] || 1;
      const next = current + delta;
      return { ...prev, [productId]: Math.max(1, next) };
    });
  };

  // Language State
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState("EN");
  const [shouldRedirectToAccount, setShouldRedirectToAccount] = useState(false);

  // Login States
  const [loginStep, setLoginStep] = useState<"mobile" | "otp">("mobile");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState("");
  const [announcementIdx, setAnnouncementIdx] = useState(0);

  const announcements = [
    "FREE shipping on orders over ₹999!",
    "Freshness Delivered Daily — 100% Natural, No Preservatives!",
    "Handpicked Millets, Traditional Rice & Artisanal Hampers",
  ];

  const pathname = usePathname();
  const router = useRouter();

  // Handle default language on mount
  useEffect(() => {
    const savedLang = localStorage.getItem("selectedLang");
    if (savedLang && translations[savedLang]) {
      setSelectedLang(savedLang);
    }
  }, []);

  const t = translations[selectedLang] || translations["EN"];

  useEffect(() => {
    const handleOpenLogin = (e: any) => {
      setShouldRedirectToAccount(e.detail?.redirect ?? false);
      setIsDrawerOpen(true);
    };
    window.addEventListener(
      "openLoginSidebar",
      handleOpenLogin as EventListener,
    );
    return () =>
      window.removeEventListener(
        "openLoginSidebar",
        handleOpenLogin as EventListener,
      );
  }, []);

  useEffect(() => {
    // Load logged in state
    const loggedIn = localStorage.getItem("isLoggedIn");
    if (loggedIn === "true") {
      setIsLoggedIn(true);
    }

    let interval: NodeJS.Timeout;
    if (loginStep === "otp" && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [loginStep, timer]);

  const handleLangChange = (code: string) => {
    setSelectedLang(code);
    localStorage.setItem("selectedLang", code);
    window.dispatchEvent(new Event("languageChange"));
    setIsLangOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userMobile");
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setIsProfileMenuOpen(false);
    window.dispatchEvent(new Event("cartUpdated"));
    router.push("/");
  };

  const handleSendOtp = async () => {
    if (!email.trim()) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setIsLoading(true);
    try {
      const response = await API.post<ResponseModel>(API_ROUTES.SENDOTP, {
        email: email.trim(),
      });
      if (response.status === 200) {
        setLoginStep("otp");
        setTimer(30);
      } else {
        setError("Failed to send OTP. Please try again.");
      }
    } catch (err: any) {
      console.error("Error sending OTP:", err);
      setError(
        err?.response?.data?.message || "Error sending OTP. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 6) {
      setError("Please enter complete OTP.");
      return;
    }
    setError("");
    setIsLoading(true);
    try {
      const response = await API.post<VerifyOTPModel>(API_ROUTES.VERIFYOTP, {
        email: email.trim(),
        otp: Number(enteredOtp),
      });
      if (response.status === 200 && response.data.data?.token) {
        const token = response.data.data.token;
        setIsLoggedIn(true);
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("token", token);
        setLoginStep("mobile");
        setOtp(["", "", "", "", "", ""]);
        setIsDrawerOpen(false);

        // Dispatch dynamic success indicator event so other pages execute their queued actions
        window.dispatchEvent(new Event("loginSuccess"));

        if (shouldRedirectToAccount) {
          router.push("/my-account");
        }
      } else {
        setError("Invalid OTP or server error. Please try again.");
      }
    } catch (err: any) {
      console.error("Error verifying OTP:", err);
      setError(
        err?.response?.data?.message || "Invalid OTP. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const [apiCategories, setApiCategories] = useState<any[]>([]);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const response = await API.post(API_ROUTES.CATEGORIES, { type: "all", status: "active" });

        console.log(`--------------------------${response.data}`);

        if (response.status === 200) {
          setApiCategories(response.data["data"] || []);
        }
      } catch (err) {
        console.error("Error fetching categories for navbar:", err);
      }
    };
    fetchCats();
  }, []);

  const iconList = [
    <Zap className="w-5 h-5" key="zap" />,
    <Leaf className="w-5 h-5" key="leaf" />,
    <Coffee className="w-5 h-5" key="coffee" />,
    <Gift className="w-5 h-5" key="gift" />,
    <Star className="w-5 h-5" key="star" />,
  ];

  const displayCategories =
    apiCategories.length > 0
      ? apiCategories.map((cat, idx) => ({
        name: cat.categoryname,
        href: `/shop?category=${encodeURIComponent(cat.categoryname)}`,
        desc: cat.description || "Explore premium organic products",
        icon: iconList[idx % iconList.length],
        image: cat.categoryimage || cat.image || null,
      }))
      : [];

  const quickLinks = [
    { name: t.home || "Home", href: "/" },
    { name: t.shop || "Shop", href: "/shop" },
    { name: t.featured || "Featured", href: "/featured" },
    { name: t.new_arrivals || "New Arrivals", href: "/new-arrivals" },
    { name: t.custom_gift?.title || "Custom Hamper", href: "/custom-hamper" },
    { name: t.gifting || "Gifting", href: "/gifts" },
    { name: t.corporate || "Corporate Gifts", href: "/corporate-orders" },
    { name: t.blog || "Blog", href: "/blog" },
    { name: t.aboutUs || "About Us", href: "/about-us" },
    { name: t.contactUs || "Contact Us", href: "/contact-us" },
  ];

  const languages = [
    { code: "EN", name: "English" },
    { code: "TA", name: "Tamil" },
    { code: "HI", name: "Hindi" },
  ];

  return (
    <>
      {/* 1. Top Brand Announcement Bar (scrolls away cleanly when page is scrolled) */}
      <div className="w-full bg-[var(--olive-dark)] text-white relative z-50">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-8 flex items-center justify-between gap-4 text-[11px] font-medium tracking-wide">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              aria-label="Previous announcement"
              onClick={() =>
                setAnnouncementIdx(
                  (prev) =>
                    (prev - 1 + announcements.length) % announcements.length,
                )
              }
              className="p-0.5 text-white/75 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Next announcement"
              onClick={() =>
                setAnnouncementIdx((prev) => (prev + 1) % announcements.length)
              }
              className="p-0.5 text-white/75 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <span className="truncate">{announcements[announcementIdx]}</span>
          </div>

          <Link
            href="/policies/shipping-policy"
            className="hidden sm:inline-block text-white/90 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Enjoy FREE Delivery on Orders Above ₹999
          </Link>
        </div>
      </div>

      <header className="sticky top-0 left-0 w-full z-50 bg-[#F3EDE2] shadow-sm">

        {/* 2. Main Header Row: Warm Heritage Canvas, Clean White Search Box, Utility Actions */}
        <div className="w-full bg-gradient-to-b from-[#F5EFE4] to-[#EEE6D6] border-b border-[var(--olive)]/15">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
            {/* Left: Mobile Menu Toggle + Enlarged Logo & Tagline */}
            <div className="flex items-center gap-2 sm:gap-3.5 shrink-0 min-w-0">
              <button
                type="button"
                aria-label="Toggle menu"
                onClick={() => setOpen(!open)}
                className="lg:hidden flex items-center justify-center w-11 h-11 min-w-[44px] rounded-lg border border-[var(--olive)]/20 bg-white/95 text-[var(--olive-dark)] hover:bg-white transition-colors cursor-pointer shadow-2xs shrink-0"
              >
                {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link href="/" className="group flex flex-col items-start shrink-0">
                <div className="w-[164px] h-[58px] sm:w-[215px] sm:h-[74px] lg:w-[260px] lg:h-[88px] overflow-hidden flex items-center">
                  <Image
                    src="/app-logo.png"
                    alt="Tradizions Logo"
                    width={498}
                    height={332}
                    priority
                    className="w-full h-auto max-w-none object-contain object-left transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <span className="-mt-1 text-[9px] sm:text-[10.5px] lg:text-[11px] font-semibold tracking-wide text-[var(--olive-dark)] leading-tight whitespace-nowrap">
                  Rooted in Tradition. Curated for Today
                </span>
              </Link>
            </div>

            {/* Center: Clean White Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setIsSearchOpen(true);
              }}
              className="hidden md:flex flex-1 min-w-0 max-w-md xl:max-w-lg items-center gap-2.5 border border-[var(--olive)]/20 hover:border-[var(--olive)]/35 bg-white rounded-xl px-4 h-11 shadow-xs transition-colors"
            >
              <Search className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (!isSearchOpen && e.target.value.trim()) {
                    setIsSearchOpen(true);
                  }
                }}
                placeholder={t.searchPlaceholder || "Search for products"}
                className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:outline-none focus-visible:outline-none focus:ring-0"
              />
            </form>

            {/* Right: Enhanced Action Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Mobile Search Trigger (44x44 easy tap target) */}
              <button
                type="button"
                aria-label="Search"
                onClick={() => setIsSearchOpen(true)}
                className="md:hidden flex items-center justify-center w-11 h-11 min-w-[44px] rounded-lg border border-[var(--olive)]/20 bg-white/95 text-[var(--olive-dark)] hover:bg-white transition-colors cursor-pointer shadow-2xs"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Language Selector */}
              <div className="hidden sm:block relative group/langdrop">
                <button
                  type="button"
                  onClick={() => setIsLangOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border border-[var(--olive)]/20 bg-white/95 hover:bg-white hover:border-[var(--olive)]/35 text-[var(--olive-dark)] transition-all cursor-pointer shadow-2xs"
                >
                  <Globe className="w-3.5 h-3.5 stroke-[1.8]" />
                  <span className="text-xs font-semibold tracking-wide">
                    {selectedLang}
                  </span>
                  <ChevronDown className="w-3 h-3 text-stone-400" />
                </button>
                <div
                  className={`absolute top-full right-0 pt-2.5 transition-all duration-200 z-50 ${isLangOpen
                    ? "opacity-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 translate-y-1 pointer-events-none group-hover/langdrop:opacity-100 group-hover/langdrop:translate-y-0 group-hover/langdrop:pointer-events-auto"
                    }`}
                >
                  <div className="w-44 bg-white border border-stone-200/90 shadow-[0_18px_40px_rgba(18,48,45,0.14)] rounded-2xl p-2 text-stone-800">
                    <p className="px-2.5 pb-1.5 pt-0.5 text-[10px] font-bold uppercase tracking-widest text-stone-400">
                      Language
                    </p>
                    <div className="space-y-1">
                      {languages.map((lang) => {
                        const isActive = selectedLang === lang.code;
                        return (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => handleLangChange(lang.code)}
                            className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${isActive
                              ? "bg-[var(--olive-dark)] text-white"
                              : "text-stone-700 hover:bg-[#FAF8F4] hover:text-[var(--olive-dark)]"
                              }`}
                          >
                            <span>{lang.name}</span>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${isActive
                                ? "bg-white/20 text-white"
                                : "bg-stone-100 text-stone-500"
                                }`}
                            >
                              {lang.code}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Login / Account (Desktop & Tablet; Mobile uses Menu Drawer so Logo stays full width) */}
              <div className="hidden sm:block relative">
                <button
                  type="button"
                  onClick={() => {
                    if (isLoggedIn) {
                      setIsProfileMenuOpen((isOpen) => !isOpen);
                    } else {
                      setShouldRedirectToAccount(true);
                      setIsDrawerOpen(true);
                    }
                  }}
                  className="inline-flex items-center gap-2 h-10 px-3 sm:px-3.5 rounded-lg border border-[var(--olive)]/20 bg-white/95 hover:bg-white hover:border-[var(--olive)]/35 text-[var(--olive-dark)] transition-all cursor-pointer shadow-2xs"
                >
                  <User className="w-3.5 h-3.5 stroke-[1.8]" />
                  <span className="hidden sm:inline text-xs font-semibold">
                    {isLoggedIn ? t.myAccount || "Account" : "Login"}
                  </span>
                </button>

                {isLoggedIn && isProfileMenuOpen && (
                  <div className="absolute right-0 top-full mt-2.5 w-44 rounded-xl border border-stone-200 bg-white p-1.5 shadow-xl ring-1 ring-black/5 z-50">
                    <Link
                      href="/my-account"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50 hover:text-[var(--olive)]"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-500 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      {t.my_account?.logout || "Logout"}
                    </button>
                  </div>
                )}
              </div>

              {/* Cart Action Button */}
              <button
                type="button"
                aria-label="Cart"
                onClick={() => window.dispatchEvent(new Event("openCartSidebar"))}
                className="relative inline-flex items-center justify-center gap-2 h-11 min-w-[44px] sm:h-10 px-3 sm:px-4 rounded-lg bg-[var(--olive-dark)] hover:bg-[var(--olive)] text-white transition-all cursor-pointer shadow-xs"
              >
                <ShoppingCart className="w-4 h-4 sm:w-3.5 sm:h-3.5 stroke-[1.9]" />
                <span className="hidden sm:inline text-xs font-semibold">
                  Cart
                </span>
                {cartCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-[var(--orange)] text-[10px] font-bold text-white leading-none">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 3. Centered Corporate Olive Navigation Bar */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:block w-full bg-[var(--olive)] border-b border-[var(--olive-dark)]/40 shadow-xs"
        >
          <div className="max-w-7xl mx-auto px-8 h-12 flex items-center justify-center gap-3 xl:gap-5">
            <Link
              href="/"
              className={`relative px-3.5 py-1.5 rounded-lg text-[12px] uppercase tracking-[0.08em] transition-all whitespace-nowrap ${pathname === "/"
                ? "font-bold text-white bg-white/20 ring-1 ring-white/25"
                : "font-medium text-white/90 hover:text-white hover:bg-white/12"
                }`}
            >
              {t.home || "HOME"}
            </Link>

            <Link
              href="/about-us"
              className={`relative px-3.5 py-1.5 rounded-lg text-[12px] uppercase tracking-[0.08em] transition-all whitespace-nowrap ${pathname === "/about-us"
                ? "font-bold text-white bg-white/20 ring-1 ring-white/25"
                : "font-medium text-white/90 hover:text-white hover:bg-white/12"
                }`}
            >
              {t.aboutUs || "ABOUT US"}
            </Link>

            <Link
              href="/shop"
              className={`relative px-3.5 py-1.5 rounded-lg text-[12px] uppercase tracking-[0.08em] transition-all whitespace-nowrap ${pathname === "/shop"
                ? "font-bold text-white bg-white/20 ring-1 ring-white/25"
                : "font-medium text-white/90 hover:text-white hover:bg-white/12"
                }`}
            >
              {t.shop || "SHOP"}
            </Link>

            {/* Category Hover Mega-Card Dropdown */}
            <div className="relative group/catdrop h-full flex items-center">
              <button
                type="button"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-medium uppercase tracking-[0.08em] text-white/90 group-hover/catdrop:text-white group-hover/catdrop:bg-white/12 transition-all whitespace-nowrap cursor-pointer"
              >
                <span>{t.categories || "CATEGORIES"}</span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover/catdrop:rotate-180" />
              </button>

              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 opacity-0 translate-y-1.5 pointer-events-none group-hover/catdrop:opacity-100 group-hover/catdrop:translate-y-0 group-hover/catdrop:pointer-events-auto transition-all duration-200 z-50">
                <div className="w-[520px] bg-white border border-stone-200/90 shadow-[0_24px_55px_rgba(18,48,45,0.14)] rounded-2xl overflow-hidden">
                  <div className="px-5 py-3 bg-[#FAF8F4] border-b border-stone-200/70 flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-stone-500">
                      {t.categories || "Shop by Category"}
                    </span>
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--olive-dark)] hover:text-[var(--orange-dark)] transition-colors"
                    >
                      <span>{t.view_all || "View All"}</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>

                  <div className="p-3 grid grid-cols-2 gap-1.5 max-h-[340px] overflow-y-auto">
                    {displayCategories.length > 0 ? (
                      displayCategories.map((cat) => {
                        const catImg = cat.image
                          ? cat.image.startsWith("http")
                            ? cat.image
                            : `${IMAGE_URL}${cat.image}`
                          : null;

                        return (
                          <Link
                            key={cat.href}
                            href={cat.href}
                            className="group/catitem flex items-center gap-3 p-2.5 rounded-xl border border-transparent hover:border-stone-200/80 hover:bg-[#FAF8F4] transition-all"
                          >
                            <div className="w-10 h-10 rounded-lg bg-[#F2F7F6] border border-stone-200/60 overflow-hidden flex items-center justify-center text-[var(--olive)] shrink-0">
                              {catImg ? (
                                <img
                                  src={catImg}
                                  alt={cat.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                cat.icon
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#1C2520] group-hover/catitem:text-[var(--olive-dark)] truncate">
                                {cat.name}
                              </p>
                              <p className="text-[10.5px] text-stone-500 truncate mt-0.5">
                                {cat.desc}
                              </p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-stone-300 group-hover/catitem:text-[var(--olive-dark)] transition-colors shrink-0" />
                          </Link>
                        );
                      })
                    ) : (
                      <Link
                        href="/shop"
                        className="col-span-2 flex items-center justify-between px-4 py-3 text-xs font-semibold text-stone-700 hover:bg-[#FAF8F4] hover:text-[var(--olive)] rounded-xl transition-colors"
                      >
                        <span>{t.shop || "All Products"}</span>
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <Link
              href="/gifts"
              className={`relative px-3.5 py-1.5 rounded-lg text-[12px] uppercase tracking-[0.08em] transition-all whitespace-nowrap ${pathname === "/gifts"
                ? "font-bold text-white bg-white/20 ring-1 ring-white/25"
                : "font-medium text-white/90 hover:text-white hover:bg-white/12"
                }`}
            >
              {t.gifting || "GIFTING"}
            </Link>

            <Link
              href="/custom-hamper"
              className={`relative px-3.5 py-1.5 rounded-lg text-[12px] uppercase tracking-[0.08em] transition-all whitespace-nowrap ${pathname === "/custom-hamper"
                ? "font-bold text-white bg-white/20 ring-1 ring-white/25"
                : "font-medium text-white/90 hover:text-white hover:bg-white/12"
                }`}
            >
              {t.custom_gift?.title || "BUILD YOUR GIFT"}
            </Link>

            <Link
              href="/corporate-orders"
              className={`relative px-3.5 py-1.5 rounded-lg text-[12px] uppercase tracking-[0.08em] transition-all whitespace-nowrap ${pathname === "/corporate-orders"
                ? "font-bold text-white bg-white/20 ring-1 ring-white/25"
                : "font-medium text-white/90 hover:text-white hover:bg-white/12"
                }`}
            >
              {t.corporate || "CORPORATE ORDERS"}
            </Link>

            {/* MORE Enhanced 2-Column Hover Card */}
            <div className="relative group/moredrop h-full flex items-center">
              <button
                type="button"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-medium uppercase tracking-[0.08em] text-white/90 group-hover/moredrop:text-white group-hover/moredrop:bg-white/12 transition-all whitespace-nowrap cursor-pointer"
              >
                <span>{t.more || "MORE"}</span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover/moredrop:rotate-180" />
              </button>
              <div className="absolute top-full right-0 pt-2 opacity-0 translate-y-1.5 pointer-events-none group-hover/moredrop:opacity-100 group-hover/moredrop:translate-y-0 group-hover/moredrop:pointer-events-auto transition-all duration-200 z-50">
                <div className="w-[410px] bg-white border border-stone-200/90 shadow-[0_22px_50px_rgba(18,48,45,0.14)] rounded-2xl overflow-hidden">
                  <div className="px-4 py-2.5 bg-[#FAF8F4] border-b border-stone-200/70">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-stone-500">
                      {t.explore_tradizions || "Explore Tradizions"}
                    </span>
                  </div>
                  <div className="p-2.5 grid grid-cols-2 gap-1.5">
                    {quickLinks.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`group/moreitem flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-all ${isActive
                            ? "font-bold text-[var(--olive-dark)] bg-[#F7F3E9]"
                            : "font-medium text-stone-700 hover:bg-[#FAF8F4] hover:text-[var(--olive-dark)]"
                            }`}
                        >
                          <span className="truncate">{item.name}</span>
                          <ChevronRight
                            className={`w-3.5 h-3.5 shrink-0 transition-transform ${isActive
                              ? "text-[var(--olive-dark)]"
                              : "text-stone-300 group-hover/moreitem:text-[var(--olive-dark)] group-hover/moreitem:translate-x-0.5"
                              }`}
                          />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Mobile Menu */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out bg-white ${open ? "max-h-screen border-b border-stone-200 shadow-md" : "max-h-0"}`}
        >
          <div className="bg-white px-6 py-8 overflow-y-auto max-h-[85vh] space-y-5">
            <div className="grid grid-cols-1 gap-4">
              <Link
                href="/"
                className="text-md font-semibold text-gray-900 border-b border-gray-50 pb-4"
                onClick={() => setOpen(false)}
              >
                {t.home}
              </Link>
              <Link
                href="/about-us"
                className="text-md font-semibold text-gray-900 border-b border-gray-50 pb-4"
                onClick={() => setOpen(false)}
              >
                {t.aboutUs || "About Us"}
              </Link>
              <Link
                href="/shop"
                className="text-md font-semibold text-gray-900 border-b border-gray-50 pb-4"
                onClick={() => setOpen(false)}
              >
                {t.shop}
              </Link>
              <Link
                href="/gifts"
                className="text-md font-semibold text-gray-900 border-b border-gray-50 pb-4"
                onClick={() => setOpen(false)}
              >
                {t.gifting || "Gifting"}
              </Link>

              {/* Mobile Gifting Links */}
              <Link
                href="/custom-hamper"
                className="block text-md font-semibold text-gray-900 border-b border-gray-50 pb-4"
                onClick={() => setOpen(false)}
              >
                {t.custom_gift?.title || "Build Your Gift"}
              </Link>
              <Link
                href="/corporate-orders"
                className="block text-md font-semibold text-gray-900 border-b border-gray-50 pb-4"
                onClick={() => setOpen(false)}
              >
                {t.corporate || "Corporate Orders"}
              </Link>

              <Link
                href="/contact-us"
                className="text-md font-semibold text-gray-900 border-b border-gray-50 pb-4"
                onClick={() => setOpen(false)}
              >
                {t.contactUs}
              </Link>

              {/* Mobile Language Selection */}
              <div className="pt-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                  {t.preferredLang}
                </p>
                <div className="flex gap-2">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleLangChange(lang.code)}
                      className={`flex-1 py-3 rounded-xl border text-[11px] font-bold tracking-widest transition-all ${selectedLang === lang.code
                        ? "bg-[var(--olive)] text-white border-[var(--olive)] shadow-lg shadow-[var(--olive)]/20"
                        : "bg-white text-gray-500 border-[#e0d4b7] hover:bg-gray-50"
                        }`}
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              className="block w-full py-3.5 text-center rounded-2xl bg-[var(--cream)] text-[var(--olive)] border border-gray-100 font-bold tracking-widest text-[12px] shadow-sm hover:bg-gray-100 transition-colors cursor-pointer"
              onClick={() => {
                setOpen(false);
                if (isLoggedIn) {
                  router.push("/my-account");
                } else {
                  setShouldRedirectToAccount(true);
                  setIsDrawerOpen(true);
                }
              }}
            >
              {t.myAccount}
            </button>
          </div>
        </div>
      </header>

      {/* --- Overlay --- */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      {/* --- Right Side Drawer --- */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[450px] bg-white z-[70] shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] transform ${isDrawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex flex-col h-full relative overflow-hidden">
          {/* Close button */}
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="absolute top-6 right-6 p-2 rounded-full hover:bg-black/5 bg-white/50 backdrop-blur-sm transition-colors z-20"
          >
            <X
              className={`w-5 h-5 ${isLoggedIn ? "text-white" : "text-gray-500"}`}
            />
          </button>

          {/* We only render the Drawer content for Login flow. */}
          {!isLoggedIn && (
            // --- LOGIN FLOW ---
            <div className="flex-1 flex flex-col px-10 py-20 animate-fade-in-right">
              <div className="mb-10">
                <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
                  {t.welcomeBack}
                </h2>
                <p className="text-gray-500 text-sm">{t.signIn}</p>
              </div>

              {loginStep === "mobile" ? (
                <div className="space-y-6 flex-1">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-3">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="Enter email address"
                      className="w-full border border-gray-200 rounded-xl py-3.5 px-4 text-sm font-bold text-gray-700 outline-none focus:border-[var(--olive)] transition-colors placeholder:text-gray-300 placeholder:font-medium"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  {error && (
                    <p className="text-red-500 text-xs mt-2 font-bold animate-fade-in-up">
                      {error}
                    </p>
                  )}

                  <button
                    onClick={handleSendOtp}
                    disabled={isLoading || !email.trim()}
                    className="w-full py-4 rounded-xl bg-[var(--olive)] text-white font-bold text-[13px] tracking-widest shadow-lg shadow-[var(--olive)]/20 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:hover:translate-y-0 flex justify-center items-center gap-2"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      t.sendOtp
                    )}
                  </button>

                  <p className="text-center text-[11px] text-gray-400 mt-4 leading-relaxed px-4">
                    {t.termsText} <br />{" "}
                    <Link
                      href="/policies/terms-and-conditions"
                      onClick={() => {
                        setIsDrawerOpen(false);
                      }}
                      className="underline hover:text-[var(--olive)]"
                    >
                      {t.termsLink}
                    </Link>{" "}
                    &{" "}
                    <Link
                      href="/policies/privacy-policy"
                      onClick={() => {
                        setIsDrawerOpen(false);
                      }}
                      className="underline hover:text-[var(--olive)]"
                    >
                      {t.privacyLink}
                    </Link>
                    .
                  </p>
                </div>
              ) : (
                <div className="space-y-6 flex-1 animate-fade-in-right">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                      {t.enterOtp}
                    </label>
                    <p className="text-xs text-gray-500 mb-6">
                      {t.sentCodeTo}{" "}
                      <span className="font-bold text-gray-900">
                        {email}
                      </span>
                    </p>

                    <div className="flex justify-between gap-2">
                      {otp.map((digit, idx) => (
                        <input
                          key={`otp-${idx}`}
                          id={`otp-${idx}`}
                          type="text"
                          maxLength={1}
                          className="w-12 h-14 border border-gray-200 rounded-xl text-center text-xl font-bold text-gray-800 focus:outline-none focus:border-[var(--olive)] focus:ring-2 focus:ring-[var(--olive)]/20 transition-all bg-gray-50 focus:bg-white"
                          value={digit}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "");
                            const newOtp = [...otp];
                            newOtp[idx] = val;
                            setOtp(newOtp);
                            if (val && idx < 5) {
                              document
                                .getElementById(`otp-${idx + 1}`)
                                ?.focus();
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Backspace" && !otp[idx] && idx > 0) {
                              document
                                .getElementById(`otp-${idx - 1}`)
                                ?.focus();
                            }
                          }}
                        />
                      ))}
                    </div>
                    {error && (
                      <p className="text-red-500 text-xs mt-3 font-bold animate-fade-in-up">
                        {error}
                      </p>
                    )}

                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => {
                        setLoginStep("mobile");
                        setOtp(["", "", "", "", "", ""]);
                        setError("");
                      }}
                      className="text-[11px] font-bold tracking-wide text-gray-500 hover:text-[var(--olive)] transition-colors"
                    >
                      Change Email
                    </button>
                    <button
                      disabled={timer > 0 || isLoading}
                      onClick={handleSendOtp}
                      className="text-[11px] font-bold tracking-wide text-[var(--orange)] disabled:text-gray-400 transition-colors"
                    >
                      {timer > 0
                        ? `${t.resendIn} 00:${timer.toString().padStart(2, "0")}`
                        : t.resendOtp}
                    </button>
                  </div>

                  <button
                    onClick={handleVerifyOtp}
                    disabled={isLoading || otp.join("").length < 6}
                    className="w-full py-4 rounded-xl bg-[var(--olive)] text-white font-bold text-[13px] tracking-widest shadow-lg shadow-[var(--olive)]/20 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:hover:translate-y-0 flex justify-center items-center gap-2 mt-4"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      t.verifyLogin
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Search Overlay */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-[100] bg-stone-950/55 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 md:p-10 animate-fade-in"
          onClick={() => {
            setIsSearchOpen(false);
            setSearchQuery("");
            setSuggestions([]);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setIsSearchOpen(false);
              setSearchQuery("");
              setSuggestions([]);
            }
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl bg-white rounded-2xl shadow-[0_24px_70px_rgba(17,24,39,0.28)] border border-stone-200/80 overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Top Search Bar */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-stone-200 bg-white flex items-center gap-3 shrink-0">
              <Search className="w-5 h-5 text-[var(--olive-dark)] shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder={t.searchPlaceholder || "Search millets, rice, gift hampers..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-stone-900 placeholder:text-stone-400 outline-none focus:outline-none focus-visible:outline-none focus:ring-0"
              />
              {searchQuery.trim() !== "" && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSuggestions([]);
                  }}
                  className="text-xs font-semibold text-stone-500 hover:text-stone-900 px-2.5 py-1 rounded-md hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                aria-label="Close search"
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery("");
                  setSuggestions([]);
                }}
                className="w-9 h-9 rounded-lg border border-stone-200 text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition-colors shrink-0 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Dialog Body */}
            <div className="flex-1 overflow-y-auto bg-[#FAF8F4]/80">
              {searchQuery.trim() === "" ? (
                <div className="p-5 sm:p-8 space-y-7">
                  {/* Popular Search Chips */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-stone-500 mb-3">
                      Popular Searches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Foxtail Millet",
                        "Little Millet",
                        "Traditional Rice",
                        "Gift Box",
                        "Dry Fruits",
                        "Coconut Shell",
                      ].map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setSearchQuery(term)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-stone-200 hover:border-[var(--olive-dark)] text-xs font-semibold text-stone-700 hover:text-[var(--olive-dark)] transition-colors cursor-pointer shadow-2xs"
                        >
                          <Search className="w-3 h-3 text-stone-400" />
                          <span>{term}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Navigation Links */}
                  <div className="pt-5 border-t border-stone-200/80">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-stone-500 mb-3">
                      Explore Collections
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        {
                          label: t.shop || "All Products",
                          sub: "Browse our full wellness range",
                          href: "/shop",
                        },
                        {
                          label: t.custom_gift?.title || "Custom Hampers",
                          sub: "Build a curated gift hamper",
                          href: "/custom-hamper",
                        },
                        {
                          label: t.corporate || "Corporate Gifting",
                          sub: "Bulk & executive wellness boxes",
                          href: "/corporate-orders",
                        },
                      ].map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="group flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-stone-200/90 hover:border-[var(--olive-dark)] transition-all shadow-2xs"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#1C2520] group-hover:text-[var(--olive-dark)] truncate">
                              {item.label}
                            </p>
                            <p className="text-[11px] text-stone-500 truncate mt-0.5">
                              {item.sub}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-[var(--olive-dark)] shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : isSearching ? (
                <div className="flex flex-col items-center justify-center py-24 text-[var(--olive-dark)] w-full">
                  <Loader2 className="w-7 h-7 animate-spin mb-3" />
                  <p className="text-sm font-medium text-stone-500">
                    {t.navbar?.searching || "Searching products..."}
                  </p>
                </div>
              ) : suggestions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-white border border-stone-200 flex items-center justify-center mb-4">
                    <Search className="w-5 h-5 text-stone-400" />
                  </div>
                  <p className="text-sm font-semibold text-stone-800">
                    {t.navbar?.no_products || "No products found"}
                  </p>
                  <p className="text-xs text-stone-500 mt-1 mb-5">
                    Try searching for millets, rice, gift hampers, or natural bowls.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => {
                      setIsSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--olive-dark)] text-white text-xs font-semibold hover:bg-[var(--olive)] transition-colors"
                  >
                    <span>Browse Shop</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div>
                  <div className="px-5 sm:px-7 py-3.5 bg-white border-b border-stone-200/80 flex items-center justify-between gap-4 sticky top-0 z-10">
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-bold text-[#1C2520] text-sm sm:text-base">
                        Products
                      </h3>
                      <span className="text-[11px] font-semibold text-stone-500 bg-stone-100 px-2.5 py-0.5 rounded-full">
                        {suggestions.length} found
                      </span>
                    </div>
                    <Link
                      href={`/shop?search=${encodeURIComponent(searchQuery)}`}
                      onClick={() => {
                        setIsSearchOpen(false);
                        setSuggestions([]);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--olive-dark)] hover:text-[var(--orange-dark)] transition-colors"
                    >
                      <span>View all products</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="p-5 sm:p-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-4">
                    {suggestions.map((product) => {
                      const mappedProduct = {
                        id: product.productid,
                        name: product.productname,
                        price: product.price,
                        sellingprice: product.sellingprice,
                        image: product.productimage,
                        category: product.category,
                        categoryid: product.categoryid,
                        itemtype: product.itemtype,
                        desc:
                          product.description ||
                          product.desc ||
                          product.brandname,
                        availablestock:
                          product.availablestock !== undefined &&
                            product.availablestock !== null
                            ? product.availablestock
                            : product.stock !== undefined &&
                              product.stock !== null
                              ? product.stock
                              : 1,
                        stock: product.stock,
                        bid: product.bid || 2,
                      };

                      return (
                        <ProductCard
                          key={mappedProduct.id}
                          product={mappedProduct}
                          compact
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchQuery("");
                            setSuggestions([]);
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
