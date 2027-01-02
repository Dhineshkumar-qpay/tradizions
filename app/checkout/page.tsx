"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Gift,
  Lock,
  MapPin,
  Plus,
  Check,
  ChevronRight,
  Tag,
} from "lucide-react";
import AddressMapSidebar from "@/components/AddressMapSidebar";
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";
import { API } from "@/service/api_service";
import { API_ROUTES, IMAGE_URL } from "@/routes/api_routes";
import { AddressData } from "@/models/address_model";
import { CheckoutProduct } from "@/models/checkout_model";
import { ShipRocketAvailability } from "@/models/shiprocket_availability";
import { useRouter } from "next/navigation";
import locationDataRaw from "../../public/location/india_states_districts.json";
import SearchableDropdown from "@/components/SearchableDropdown";

const locationData: Record<string, string[]> = locationDataRaw as any;

const translations: Record<string, any> = {
  EN: en,
  TA: ta,
  HI: hi,
};

const loadRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

export default function CheckoutPage() {
  const [selectedLang, setSelectedLang] = useState("EN");
  const [addresses, setAddresses] = useState<AddressData[]>([]);
  const [cartItems, setCartItems] = useState<CheckoutProduct[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<number | null>(null);
  const [shippingCharges, setShippingCharges] = useState(0);
  const [isFetchingShipping, setIsFetchingShipping] = useState(false);

  // Address Form States
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [title, setTitle] = useState("Home");
  const [name, setName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [addressEmail, setAddressEmail] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [selectedStateName, setSelectedStateName] = useState("");
  const [selectedDistrictName, setSelectedDistrictName] = useState("");
  const [statesList, setStatesList] = useState<string[]>(
    Object.keys(locationData),
  );
  const [districtsList, setDistrictsList] = useState<string[]>([]);
  const [isMapOpen, setIsMapOpen] = useState(false);

  const router = useRouter();

  const handleAddressSelectedFromMap = (data: any) => {
    if (data.addressLine) setAddressLine(data.addressLine);
    if (data.city) setCity(data.city);
    if (data.pincode) setPincode(data.pincode);
    if (data.state) {
      setSelectedStateName(data.state);
      setDistrictsList(locationData[data.state] || []);
    }
    if (data.district) {
      setSelectedDistrictName(data.district);
    }
    setIsMapOpen(false);
  };

  const fetchAddresses = async () => {
    try {
      const response = await API.post(API_ROUTES.GETALLADDRESS);
      if (response.status === 200) {
        setAddresses(response.data?.data || []);
        // Automatically select the first address if available
        if (response.data?.data?.length > 0) {
          setSelectedAddressId(response.data.data[0].addressid);
        }
      }
    } catch (err) {
      console.error("Error fetching addresses:", err);
    }
  };

  // Location logic handled locally now
  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !name.trim() ||
      !mobileNumber.trim() ||
      !addressLine.trim() ||
      !city.trim() ||
      !pincode.trim() ||
      !selectedStateName ||
      !selectedDistrictName
    ) {
      alert("Please fill all required address fields.");
      return;
    }
    try {
      const payload = {
        addressid: 0,
        title: title || "Home",
        fullname: name,
        mobilenumber: mobileNumber || "",
        email: addressEmail,
        addressline: addressLine,
        landmark: landmark,
        city: city,
        district: selectedDistrictName,
        state: selectedStateName,
        country: "India",
        pincode: Number(pincode) || 638008,
        latitude: 11.3667,
        longitude: 77.7867,
      };

      const response = await API.post(API_ROUTES.ADDADDRESS, payload);
      if (response.status === 200) {
        alert("Address added successfully!");
        fetchAddresses();
        setShowAddressForm(false);
        setTitle("Home");
        setName("");
        setMobileNumber("");
        setAddressEmail("");
        setAddressLine("");
        setLandmark("");
        setCity("");
        setPincode("");
        setSelectedStateName("");
        setSelectedDistrictName("");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        alert("Failed to save address.");
      }
    } catch (err: any) {
      console.error("Error saving address:", err);
      alert(
        err?.response?.data?.message ||
        "An error occurred while saving address.",
      );
    }
  };

  const [activeCoupons, setActiveCoupons] = useState<any[]>([]);
  const [isLoadingCoupons, setIsLoadingCoupons] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);

  const fetchCoupons = async () => {
    setIsLoadingCoupons(true);
    try {
      const response = await API.get(API_ROUTES.GET_ACTIVE_COUPONS);
      if (response.status === 200 && response.data?.success) {
        setActiveCoupons(response.data.coupons || []);
      }
    } catch (err) {
      console.error("Error fetching coupons:", err);
    } finally {
      setIsLoadingCoupons(false);
    }
  };

  const fetchCart = async () => {
    try {
      const response = await API.post(API_ROUTES.CHECKOUTDETAIL);
      if (response.status === 200) {
        setCartItems(response.data?.data?.products || []);
        setTotalAmount(response.data?.data?.totalamount || 0);
      }
    } catch (err) {
      console.error("Error fetching cart:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await Promise.all([fetchAddresses(), fetchCart(), fetchCoupons()]);
      setIsLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (!isLoading && cartItems.length === 0) {
      router.push("/");
      setTimeout(() => window.dispatchEvent(new Event("openCartSidebar")), 500);
    }
  }, [isLoading, cartItems, router]);

  useEffect(() => {
    const fetchShipping = async () => {
      if (selectedAddressId && cartItems.length > 0) {
        const address = addresses.find(a => a.addressid === selectedAddressId);
        if (address && address.pincode) {
          setIsFetchingShipping(true);
          try {
            let totalWeightInKg = 0;
            cartItems.forEach(item => {
              const qty = item.quantity || 1;
              const weightVal = item.weight || 0;
              const unit = (item.unit || "kg").toLowerCase();
              let weightInKg = weightVal;
              if (unit.startsWith("g") && unit !== "gallon") {
                weightInKg = weightVal / 1000;
              }
              totalWeightInKg += weightInKg * qty;
            });
            const response = await API.post(API_ROUTES.CHECK_SERVICEABILITY, {
              pickup_postcode: "",
              delivery_postcode: address.pincode.toString(),
              weight: totalWeightInKg > 0 ? totalWeightInKg : 0.5,
              cod: 0
            });
            const shipData: ShipRocketAvailability = response.data?.data;
            const companies = shipData?.data?.available_courier_companies || [];
            if (companies.length > 0) {
              const averageRate = companies.reduce((sum: any, company: any) => sum + Number(company.rate || 0), 0) / companies.length;
              setShippingCharges(Math.round(averageRate + 10));
            } else {
              setShippingCharges(0);
            }
          } catch (err) {
            console.error("Error fetching shipping:", err);
            setShippingCharges(0);
          } finally {
            setIsFetchingShipping(false);
          }
        }
      } else {
        setShippingCharges(0);
      }
    };
    fetchShipping();
  }, [selectedAddressId, addresses, cartItems]);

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

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [couponSuccessMsg, setCouponSuccessMsg] = useState("");

  const handleApplyCoupon = async () => {
    if (!couponCode) {
      setCouponError("Please enter a coupon code");
      return;
    }

    setIsApplyingCoupon(true);
    setCouponError("");
    setCouponSuccessMsg("");

    try {
      const response = await API.post(API_ROUTES.APPLY_COUPON, {
        code: couponCode,
        cartTotal: totalAmount,
      });
      if (response.status === 200 && response.data?.success) {
        setAppliedCoupon(response.data.coupon);
        setCouponDiscount(response.data.discount_amount);
        setCouponSuccessMsg(response.data.message);
      }
    } catch (err: any) {
      setCouponError(err.response?.data?.message || "Failed to apply coupon");
      setAppliedCoupon(null);
      setCouponDiscount(0);
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode("");
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setCouponError("");
    setCouponSuccessMsg("");
  };

  // Total calculations consistent with cart page
  const deliveryCharges = shippingCharges;
  const grandTotal = Math.max(
    0,
    totalAmount - couponDiscount + deliveryCharges,
  );

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      alert("Please select a delivery address.");
      return;
    }

    setIsPlacingOrder(true);
    try {
      const body: any = {
        addressid: selectedAddressId,
        shippingamount: shippingCharges,
        totalamount: grandTotal,
        coupon_code: appliedCoupon ? appliedCoupon.code : undefined,
      };

      // 1. Create order on the backend FIRST
      const apiRes = await API.post(API_ROUTES.PLACEORDER, body);
      if (apiRes.status !== 200 || !apiRes.data?.data) {
        alert("Failed to place order. Please try again.");
        setIsPlacingOrder(false);
        return;
      }

      const orderData = apiRes.data.data;
      const currentOrderId = orderData.orderid || apiRes.data.orderid;
      const razorpayOrderId = orderData.paymentOrder?.id || orderData.razorpay_order_id || apiRes.data.razorpay_order_id || orderData.payment_order_id;

      // 2. Load Razorpay
      const res = await loadRazorpay();
      if (!res) {
        alert("Razorpay SDK failed to load. Are you online?");
        setIsPlacingOrder(false);
        return;
      }

      // 3. Setup options
      const options: any = {
        key: "rzp_test_Thr5HiMKgLTI4V",
        amount: Math.round(grandTotal * 100),
        currency: "INR",
        name: "Tradizions",
        description: "Order Payment",
        handler: async function (response: any) {
          try {
            // 4. Verify payment
            await API.post("/order/verify-payment", {
              orderid: currentOrderId,
              payment_id: response.razorpay_payment_id,
              payment_order_id: response.razorpay_order_id || razorpayOrderId,
              signature: response.razorpay_signature,
            });

            setPlacedOrderId(currentOrderId);

            // Add wallet points based on the grand total
            try {
              await API.post(API_ROUTES.ADD_WALLET_POINTS, {
                amount_spent: grandTotal,
              });
            } catch (walletErr) {
              console.error("Error adding wallet points:", walletErr);
            }

            setOrderPlaced(true);
            window.dispatchEvent(new Event("cartUpdated"));
            window.scrollTo({ top: 0, behavior: "smooth" });
          } catch (err: any) {
            console.error("Error verifying payment:", err);
            alert(
              err?.response?.data?.message ||
              "Payment verification failed. Please contact support.",
            );
          } finally {
            setIsPlacingOrder(false);
          }
        },
        prefill: {
          name: "Customer",
          email: "customer@example.com",
          contact: "9999999999",
        },
        theme: {
          color: "#556B2F",
        },
        modal: {
          ondismiss: function () {
            setIsPlacingOrder(false);
          },
        },
      };

      if (razorpayOrderId) {
        options.order_id = razorpayOrderId;
      }

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();

      paymentObject.on("payment.failed", function (response: any) {
        alert(response.error.description);
        setIsPlacingOrder(false);
      });
    } catch (err: any) {
      console.error("Error with payment/order flow:", err);
      alert(err?.response?.data?.message || "An error occurred during checkout.");
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf9f6]">
        <div className="w-10 h-10 border-4 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center p-6 relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[var(--olive)] opacity-10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[var(--orange)] opacity-5 rounded-full blur-[100px] pointer-events-none" />

        <div className="w-full max-w-md bg-white shadow-[0_20px_50px_rgba(0,0,0,0.05)] overflow-hidden animate-receipt rounded-2xl relative z-10 border border-gray-100">
          {/* Header */}
          <div className="bg-gradient-to-br from-[#2c3e21] to-[var(--olive)] px-8 py-12 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

            <div className="relative">
              <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_0_8px_rgba(255,255,255,0.05)] animate-pulse-slow">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-inner">
                  <svg className="w-8 h-8 text-[var(--olive)]" fill="none" stroke="currentColor" strokeWidth="3.5" viewBox="0 0 24 24">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: 100, strokeDashoffset: 100, animation: "draw 0.6s cubic-bezier(0.65, 0, 0.45, 1) 0.3s forwards" }} />
                  </svg>
                </div>
              </div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight mb-3 animate-stagger-1 drop-shadow-sm">
                {t.checkout?.order_confirmed || "Payment Successful"}
              </h1>
              <p className="text-white/80 text-sm font-medium animate-stagger-1 max-w-[280px] mx-auto leading-relaxed">
                {t.order_confirmed_desc || "Your order has been processed securely and is now confirmed."}
              </p>
            </div>
          </div>

          {/* Details */}
          <div className="px-8 py-8 bg-white">
            <div className="mb-8 animate-stagger-2">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-5 flex items-center gap-3">
                <span className="w-full h-px bg-gray-100"></span>
                <span className="shrink-0">Transaction Details</span>
                <span className="w-full h-px bg-gray-100"></span>
              </h3>

              <div className="space-y-4 bg-gray-50/50 p-5 rounded-xl border border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500 font-medium">Order ID</span>
                  <span className="text-sm font-bold text-gray-900 bg-white px-2 py-1 rounded shadow-sm border border-gray-100">TRA-QP{placedOrderId}0</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500 font-medium">Date</span>
                  <span className="text-sm font-bold text-gray-900">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center mb-8 bg-gradient-to-r from-gray-50 to-white p-5 rounded-xl border border-gray-200 shadow-sm animate-stagger-3 relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--olive)]"></div>
              <span className="text-xs font-black text-gray-500 uppercase tracking-widest pl-2">Total Paid</span>
              <span className="text-2xl font-black text-[var(--olive-dark)] tracking-tight">
                ₹{grandTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
              </span>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 animate-stagger-4">
              <Link
                href="/shop"
                className="w-full py-4 bg-[var(--olive)] text-white text-[11px] font-bold tracking-[0.2em] uppercase flex items-center justify-center hover:bg-[var(--olive-dark)] transition-all duration-300 shadow-[0_8px_20px_rgba(0,0,0,0.08)] hover:shadow-[0_10px_25px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 rounded-xl"
              >
                {t.continue_shopping || "Continue Shopping"}
              </Link>

              <Link
                href={`/order-detail?id=${placedOrderId}`}
                className="w-full py-3.5 bg-gray-900 text-white text-[10px] font-bold tracking-widest uppercase flex items-center justify-center hover:bg-black transition-colors shadow-sm rounded-xl"
              >
                {t.track_order || "Track Order"}
              </Link>
            </div>
          </div>
        </div>
        <style jsx>{`
          .animate-receipt {
            animation: slideUpFade 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          .animate-stagger-1 { opacity: 0; animation: staggerFade 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards; }
          .animate-stagger-2 { opacity: 0; animation: staggerFade 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.4s forwards; }
          .animate-stagger-3 { opacity: 0; animation: staggerFade 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards; }
          .animate-stagger-4 { opacity: 0; animation: staggerFade 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.6s forwards; }
          .animate-pulse-slow { animation: pulseSlow 3s infinite ease-in-out; }
          
          @keyframes slideUpFade {
            0% { transform: translateY(40px) scale(0.96); opacity: 0; }
            100% { transform: translateY(0) scale(1); opacity: 1; }
          }
          @keyframes staggerFade {
            0% { opacity: 0; transform: translateY(12px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          @keyframes draw {
            to { stroke-dashoffset: 0; }
          }
          @keyframes pulseSlow {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white pb-24 selection:bg-[var(--olive)] selection:text-white text-stone-700">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 md:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column - Cart Items List & Delivery Address */}
          <div className="lg:col-span-8 space-y-10">
            {/* Cart Items Rows (Reference Style) */}
            <div>
              {cartItems.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-stone-200 rounded-2xl bg-[#F7F8F9]">
                  <p className="text-sm font-semibold text-stone-700 mb-3">
                    Your checkout cart is empty
                  </p>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--olive)] text-white text-xs font-bold hover:bg-[var(--olive-dark)] transition-colors"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-stone-200/80">
                  {cartItems.map((item, idx) => {
                    const isCustomGift = item.itemtype === "customgift";
                    const rawImage = isCustomGift
                      ? item.giftpackimage
                      : item.image;
                    const itemImage = rawImage?.startsWith("http")
                      ? rawImage
                      : `${IMAGE_URL || ""}${rawImage}`;
                    const itemName = isCustomGift
                      ? item.giftpackname
                      : item.name;
                    const unitPrice = isCustomGift
                      ? (item.totalprice ?? 0) / (item.quantity || 1)
                      : (item.sellingprice ?? 0) > 0
                        ? (item.sellingprice ?? 0)
                        : (item.price ?? 0);
                    const lineTotal = unitPrice * (item.quantity || 1);

                    return (
                      <div
                        key={item.cartid || idx}
                        className="py-5 first:pt-1 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="flex items-start gap-4 sm:gap-5 min-w-0 flex-1">
                          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-stone-50 overflow-hidden shrink-0 border border-stone-200/70">
                            <img
                              src={itemImage || "/placeholder.png"}
                              className="w-full h-full object-cover"
                              alt={itemName || ""}
                            />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <h3 className="text-base sm:text-lg font-bold text-[#1C2520] leading-snug line-clamp-2">
                              {itemName}
                            </h3>

                            <p className="text-xs text-stone-600 font-medium tabular-nums">
                              {item.quantity} {t.checkout?.items || "Qty"} × ₹
                              {unitPrice.toLocaleString("en-IN", {
                                maximumFractionDigits: 2,
                              })}
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              {item.weight != null && item.unit && (
                                <span className="bg-[#F3F4F6] text-stone-600 text-[11px] font-medium px-2.5 py-0.5 rounded-md">
                                  {item.weight} {item.unit}
                                </span>
                              )}
                              <span className="bg-[#F3F4F6] text-stone-600 text-[11px] font-medium px-2.5 py-0.5 rounded-md">
                                {t.checkout?.qty || "Qty:"} {item.quantity}
                              </span>
                              {item.giftcard && (
                                <span className="inline-flex items-center gap-1 bg-[var(--olive)]/10 text-[var(--olive-dark)] text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                                  <Gift className="w-3 h-3" />
                                  {item.giftcard.cardname}
                                </span>
                              )}
                            </div>

                            {isCustomGift &&
                              item.products &&
                              item.products.length > 0 && (
                                <div className="mt-2.5 bg-[#F7F8F9] p-3 rounded-xl border border-stone-200/70 space-y-1.5 max-w-md">
                                  <div className="flex justify-between items-center border-b border-stone-200/80 pb-1">
                                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                                      {t.checkout?.included_items ||
                                        "Included Items"}
                                    </span>
                                    <span className="text-[10px] font-semibold text-stone-600">
                                      {t.checkout?.box || "Box:"} ₹
                                      {item.giftpackprice || 0}
                                    </span>
                                  </div>
                                  {item.products.map((p, pIdx) => (
                                    <div
                                      key={pIdx}
                                      className="flex justify-between items-center text-[11px]"
                                    >
                                      <span className="text-stone-700 truncate pr-2 flex-1">
                                        {p.quantity} × {p.productname}
                                      </span>
                                      <span className="font-semibold text-stone-900 shrink-0 tabular-nums">
                                        ₹
                                        {(
                                          p.totalprice ||
                                          (p.sellingprice ?? 0) *
                                            (p.quantity ?? 1) ||
                                          0
                                        ).toLocaleString("en-IN", {
                                          maximumFractionDigits: 2,
                                        })}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-1">
                          <span className="text-base font-bold text-[#1C2520] tabular-nums">
                            ₹
                            {lineTotal.toLocaleString("en-IN", {
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Delivery Address Section */}
            <div className="pt-8 border-t border-stone-200/80">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-[#1C2520]">
                    {t.checkout?.delivery_address || "Delivery Address"}
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {t.checkout?.select_delivery ||
                      "Select where you want your order delivered"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 hover:border-[var(--olive)] text-xs font-semibold text-stone-800 hover:text-[var(--olive)] transition-colors cursor-pointer"
                >
                  {!showAddressForm && <Plus className="w-3.5 h-3.5" />}
                  <span>
                    {showAddressForm
                      ? t.checkout?.cancel || "Cancel"
                      : t.checkout?.add_new_address || "Add New Address"}
                  </span>
                </button>
              </div>

              {addresses.length > 0 ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {addresses.slice(0, 4).map((addr) => {
                      const isSelected = selectedAddressId === addr.addressid;
                      return (
                        <button
                          key={addr.addressid}
                          type="button"
                          onClick={() =>
                            addr.addressid !== undefined &&
                            setSelectedAddressId(addr.addressid)
                          }
                          className={`p-4 rounded-xl border text-left transition-all cursor-pointer relative ${
                            isSelected
                              ? "border-[1.5px] border-[var(--olive)] bg-[#F2F7F6]/60"
                              : "border-stone-200 bg-white hover:border-stone-300"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="inline-flex px-2 py-0.5 rounded bg-stone-100 text-[10px] font-bold uppercase tracking-wider text-stone-700">
                              {addr.title || "Address"}
                            </span>
                            {isSelected && (
                              <span className="w-5 h-5 rounded-full bg-[var(--olive)] text-white flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-[#1C2520] truncate">
                            {addr.fullname}
                          </p>
                          <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">
                            {addr.addressline}
                            {addr.city ? `, ${addr.city}` : ""}
                            {addr.state ? `, ${addr.state}` : ""}
                            {addr.pincode ? ` - ${addr.pincode}` : ""}
                          </p>
                          {addr.mobilenumber && (
                            <p className="text-[11px] font-medium text-stone-500 mt-2">
                              +91 {addr.mobilenumber}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {addresses.length > 4 && (
                    <div className="pt-2">
                      <label className="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                        Or choose from all saved addresses
                      </label>
                      <SearchableDropdown
                        options={addresses.map((addr) => ({
                          label: `${addr.title}, ${addr.addressline}, ${addr.city}`,
                          value: addr.addressid,
                        }))}
                        value={selectedAddressId}
                        placeholder={
                          t.checkout?.select_address || "Select an address"
                        }
                        onChange={(val) => {
                          setSelectedAddressId(Number(val));
                        }}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-stone-300 bg-[#F7F8F9] p-6 text-center">
                  <MapPin className="w-6 h-6 text-stone-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-stone-800">
                    No saved addresses yet
                  </p>
                  <p className="text-xs text-stone-500 mt-1 mb-4">
                    Add your delivery address to continue.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--olive)] text-white text-xs font-bold hover:bg-[var(--olive-dark)] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t.checkout?.add_new_address || "Add New Address"}
                  </button>
                </div>
              )}

              {showAddressForm && (
                <div className="mt-6 border border-stone-200 rounded-xl p-5 sm:p-6 bg-[#F7F8F9]/80">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <h3 className="text-sm font-bold text-[#1C2520]">
                      {t.checkout?.enter_details || "New Address Details"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsMapOpen(true)}
                      className="inline-flex items-center gap-1.5 py-2 px-3.5 bg-white text-stone-800 border border-stone-300 rounded-lg font-semibold text-xs hover:border-[var(--olive)] transition-colors cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[var(--olive)]" />
                      {t.checkout?.select_from_map || "Pick from Map"}
                    </button>
                  </div>
                  <form onSubmit={handleSaveAddress} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                          {t.checkout?.title || "Address Label"}
                        </label>
                        <select
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                        >
                          <option value="Home">
                            {t.checkout?.home || "Home"}
                          </option>
                          <option value="Office">
                            {t.checkout?.office || "Office"}
                          </option>
                          <option value="Other">
                            {t.checkout?.other || "Other"}
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                          {t.checkout?.name || "Full Name"} *
                        </label>
                        <input
                          type="text"
                          placeholder="Your Name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                          {t.checkout?.mobile_number || "Mobile Number"} *
                        </label>
                        <input
                          type="tel"
                          placeholder="10-digit Mobile Number"
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value)}
                          className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                          {t.checkout?.email_address || "Email Address"} *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="Required for order updates"
                          value={addressEmail}
                          onChange={(e) => setAddressEmail(e.target.value)}
                          className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                        {t.checkout?.address_line || "Address Line"} *
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Flat / House No. / Street Name"
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none resize-none text-stone-900 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                        {t.checkout?.landmark || "Landmark"}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Near Water Tank (Optional)"
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                          {t.checkout?.state || "State"} *
                        </label>
                        <SearchableDropdown
                          options={statesList}
                          value={selectedStateName}
                          placeholder={
                            t.checkout?.select_state || "Select State"
                          }
                          onChange={(val) => {
                            setSelectedStateName(val);
                            setDistrictsList(locationData[val] || []);
                            setSelectedDistrictName("");
                          }}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                          {t.checkout?.district || "District"} *
                        </label>
                        <SearchableDropdown
                          options={districtsList}
                          value={selectedDistrictName}
                          placeholder={
                            t.checkout?.select_district || "Select District"
                          }
                          disabled={!selectedStateName}
                          onChange={(val) => {
                            setSelectedDistrictName(val);
                          }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                          {t.checkout?.city || "City"} *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Erode"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1.5">
                          {t.checkout?.pincode || "Pincode"} *
                        </label>
                        <input
                          type="text"
                          placeholder="6-digit pincode"
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                        />
                      </div>
                    </div>
                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full py-3 bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                      >
                        {t.checkout?.save_address || "Save Delivery Address"}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Floating Review Order Details Card */}
          <div className="lg:col-span-4 w-full">
            <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_12px_36px_rgba(17,24,39,0.06)] lg:sticky lg:top-36">
              <h2 className="text-lg font-bold tracking-tight text-[#1C2520] mb-4">
                {t.checkout?.review_order_details || "Review Order Details"}
              </h2>

              {/* Soft Rounded Gray Item Summary Box */}
              {cartItems.length > 0 && (
                <div className="bg-[#F7F8F9] rounded-xl divide-y divide-stone-200/70 overflow-hidden mb-5">
                  {cartItems.map((item, idx) => {
                    const isCustomGift = item.itemtype === "customgift";
                    const itemName = isCustomGift
                      ? item.giftpackname
                      : item.name;
                    const unitPrice = isCustomGift
                      ? (item.totalprice ?? 0) / (item.quantity || 1)
                      : (item.sellingprice ?? 0) > 0
                        ? (item.sellingprice ?? 0)
                        : (item.price ?? 0);
                    const lineTotal = unitPrice * (item.quantity || 1);

                    return (
                      <div
                        key={item.cartid || idx}
                        className="px-4 py-3 flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="text-xs font-medium text-stone-400 tabular-nums pt-0.5 shrink-0">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#1C2520] truncate">
                              {itemName}
                            </p>
                            <p className="text-[11px] text-stone-500 mt-0.5 tabular-nums">
                              {item.quantity} × ₹
                              {unitPrice.toLocaleString("en-IN", {
                                maximumFractionDigits: 2,
                              })}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#1C2520] tabular-nums whitespace-nowrap pt-0.5">
                          = ₹
                          {lineTotal.toLocaleString("en-IN", {
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Compact Coupon Section */}
              <div className="mb-5">
                <label className="flex items-center gap-1.5 text-[11px] font-bold text-stone-700 uppercase tracking-wider mb-2">
                  <Tag className="w-3.5 h-3.5 text-[var(--orange)]" />
                  Have a coupon?
                </label>
                {totalAmount > 5000 ? (
                  <>
                    <div className="flex gap-2 mb-2.5">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) =>
                          setCouponCode(e.target.value.toUpperCase())
                        }
                        placeholder="Enter coupon code"
                        disabled={!!appliedCoupon}
                        className="flex-1 border border-stone-200 bg-[#F7F8F9] focus:bg-white rounded-lg py-2 px-3 focus:border-[var(--olive)] outline-none text-xs font-semibold tracking-wider disabled:opacity-60"
                      />
                      {!appliedCoupon ? (
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={isApplyingCoupon || !couponCode}
                          className="px-3.5 py-2 bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isApplyingCoupon ? "..." : "Apply"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="px-3.5 py-2 bg-red-50 text-red-600 border border-red-200 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {couponError && (
                      <p className="text-red-500 text-xs mb-2 font-medium">
                        {couponError}
                      </p>
                    )}
                    {couponSuccessMsg && (
                      <p className="text-emerald-700 text-xs mb-2 font-medium">
                        {couponSuccessMsg}
                      </p>
                    )}

                    {!isLoadingCoupons && activeCoupons.length > 0 && (
                      <div className="space-y-2 mt-3">
                        {activeCoupons.map((coupon, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl bg-[#F2F7F6] border border-[var(--olive)]/20 p-3 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-xs tracking-wider text-[var(--olive-dark)]">
                                {coupon.code}
                              </span>
                              <p className="text-[11px] text-stone-600 truncate">
                                {coupon.discount_type === "percentage"
                                  ? `${coupon.discount_value}% OFF`
                                  : `₹${coupon.discount_value} OFF`}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setCouponCode(coupon.code);
                                setCopiedCoupon(coupon.code);
                                setTimeout(() => setCopiedCoupon(null), 2000);
                              }}
                              disabled={!!appliedCoupon}
                              className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-[11px] font-bold text-[var(--olive-dark)] hover:border-[var(--olive)] cursor-pointer disabled:opacity-40"
                            >
                              {copiedCoupon === coupon.code ? "✓ Copied" : "Copy"}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-[11px] text-stone-500 bg-[#F7F8F9] rounded-lg px-3 py-2">
                    Coupons unlock on orders above ₹5,000.
                  </p>
                )}
              </div>

              {/* Fee Breakdown */}
              <div className="space-y-2.5 text-xs sm:text-[13px] pt-2">
                <div className="flex justify-between">
                  <span className="text-stone-500">
                    {t.checkout?.shipping || "Shipping Fee"}
                  </span>
                  <span
                    className={`font-semibold tabular-nums ${
                      deliveryCharges === 0 && !isFetchingShipping
                        ? "text-emerald-700"
                        : "text-[#1C2520]"
                    }`}
                  >
                    {isFetchingShipping
                      ? "Calculating..."
                      : deliveryCharges === 0
                        ? t.checkout?.free || "FREE"
                        : `₹${deliveryCharges.toLocaleString("en-IN", {
                            maximumFractionDigits: 2,
                          })}`}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-stone-500">
                    {t.checkout?.subtotal || "Subtotal"}
                  </span>
                  <span className="font-semibold text-[#1C2520] tabular-nums">
                    ₹
                    {totalAmount.toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-semibold tabular-nums">
                      - ₹
                      {couponDiscount.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                )}
              </div>

              {/* Grand Total */}
              <div className="flex justify-between items-baseline pt-4 mt-4 border-t border-stone-200 mb-5">
                <span className="text-sm font-bold text-[#1C2520]">
                  {t.checkout?.total_amount || "Grand Total"}
                </span>
                <span className="text-xl font-extrabold text-[#1C2520] tabular-nums">
                  ₹
                  {grandTotal.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>

              {/* Payment CTA Button (Disabled per user request) */}
              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={true}
                className="w-full py-3.5 bg-[var(--olive)] text-white text-xs sm:text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {isPlacingOrder
                    ? t.checkout?.processing || "Processing..."
                    : t.checkout?.place_order || "Checkout"}
                </span>
              </button>

              <p className="text-[11px] text-center text-stone-400 mt-4 leading-relaxed">
                <Lock className="w-3 h-3 inline-block mr-1 -mt-0.5" />
                Safe & Secure ·{" "}
                <Link
                  href="/policies/terms-and-conditions"
                  className="underline hover:text-[var(--olive)]"
                >
                  {t.checkout?.terms || "Terms"}
                </Link>{" "}
                &{" "}
                <Link
                  href="/policies/privacy-policy"
                  className="underline hover:text-[var(--olive)]"
                >
                  {t.checkout?.privacy || "Privacy"}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      <AddressMapSidebar
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        onSelectAddress={handleAddressSelectedFromMap}
      />
    </main>
  );
}
