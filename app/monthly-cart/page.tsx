"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, MapPin, Plus, Check } from "lucide-react";
import { API } from "@/service/api_service";
import { API_ROUTES, IMAGE_URL } from "@/routes/api_routes";
import { AddressData } from "@/models/address_model";
import { MonthlyCartData } from "@/models/calculator_model";
import locationDataRaw from "../../public/location/india_states_districts.json";
import SearchableDropdown from "@/components/SearchableDropdown";
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";

const translations: Record<string, any> = {
  EN: en,
  TA: ta,
  HI: hi,
};

const locationData: Record<string, string[]> = locationDataRaw as any;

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

export default function MonthlyCartPage() {
  const router = useRouter();
  const [cartData, setCartData] = useState<MonthlyCartData | null>(null);
  const [addresses, setAddresses] = useState<AddressData[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<number | null>(null);
  const [selectedLang, setSelectedLang] = useState("EN");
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
  const [statesList, setStatesList] = useState<string[]>(Object.keys(locationData));
  const [districtsList, setDistrictsList] = useState<string[]>([]);

  const fetchAddresses = async () => {
    try {
      const response = await API.post(API_ROUTES.GETALLADDRESS);
      if (response.status === 200) {
        setAddresses(response.data?.data || []);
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
    if (!name.trim() || !mobileNumber.trim() || !addressLine.trim() || !city.trim() || !pincode.trim() || !selectedStateName || !selectedDistrictName) {
      alert("Please fill all required address fields.");
      return;
    }
    try {
      const payload = {
        addressid: 0,
        title: title || "Home",
        fullname: name || "",
        mobilenumber: mobileNumber || "",
        email: addressEmail,
        addressline: addressLine,
        landmark: landmark,
        city: city,
        district: selectedDistrictName,
        districtid: 1,
        state: selectedStateName,
        stateid: 1,
        country: "India",
        pincode: pincode,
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
      } else {
        alert("Failed to save address.");
      }
    } catch (err: any) {
      console.error("Error saving address:", err);
      alert(err?.response?.data?.message || "An error occurred while saving address.");
    }
  };

  const fetchCart = async () => {
    try {
      const response = await API.post(API_ROUTES.GETCALCULATORCART);
      if (response.status === 200) {
        const data = response.data?.data || null;
        setCartData(data);
        if (!data || !data.items || data.items.length === 0) {
          window.location.href = "/";
        }
      } else {
        window.location.href = "/";
      }
    } catch (err) {
      console.error("Error fetching cart:", err);
      window.location.href = "/";
    }
  };

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await Promise.all([fetchAddresses(), fetchCart()]);
      setIsLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    const fetchShipping = async () => {
      if (selectedAddressId && cartData?.items?.length) {
        const address = addresses.find(a => a.addressid === selectedAddressId);
        if (address && address.pincode) {
          setIsFetchingShipping(true);
          try {
            let totalWeightInKg = 0;
            cartData.items.forEach(item => {
              totalWeightInKg += (item.totalquantitykg || 0);
            });
            const response = await API.post(API_ROUTES.CHECK_SERVICEABILITY, {
              pickup_postcode: "",
              delivery_postcode: address.pincode.toString(),
              weight: totalWeightInKg > 0 ? totalWeightInKg : 0.5,
              cod: 0
            });
            const shipData = response.data?.data;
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
  }, [selectedAddressId, addresses, cartData]);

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

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      alert("Please select a delivery address.");
      return;
    }

    setIsPlacingOrder(true);
    try {
      const shipCharge = Number(shippingCharges || 0);
      const grandTotal = Number(cartData?.totalamount || 0) + shipCharge;
      const body = {
        addressid: selectedAddressId,
        shippingamount: shipCharge,
      };

      const apiRes = await API.post(API_ROUTES.PLACECALCULATORORDER, body);

      if (apiRes.status !== 200 || !apiRes.data?.data) {
        alert("Failed to initiate order.");
        setIsPlacingOrder(false);
        return;
      }

      const orderData = apiRes.data.data;
      const currentOrderId = orderData.orderid || apiRes.data.orderid;
      const razorpayOrderId = orderData.paymentOrder?.id || orderData.razorpay_order_id || apiRes.data.razorpay_order_id || orderData.payment_order_id;

      const res = await loadRazorpay();
      if (!res) {
        alert("Razorpay SDK failed to load. Are you online?");
        setIsPlacingOrder(false);
        return;
      }

      const options: any = {
        key: "rzp_test_Thr5HiMKgLTI4V",
        amount: Math.round(grandTotal * 100),
        currency: "INR",
        name: "Tradizions",
        description: "Monthly Order Payment",
        handler: async function (response: any) {
          try {
            await API.post("/monthly/verify-payment", {
              orderid: currentOrderId,
              payment_id: response.razorpay_payment_id,
              payment_order_id: response.razorpay_order_id || razorpayOrderId,
              signature: response.razorpay_signature,
            });

            setPlacedOrderId(currentOrderId);
            setOrderPlaced(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
          } catch (err: any) {
            console.error("Error verifying payment:", err);
            alert(err?.response?.data?.message || "An error occurred while verifying payment.");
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
      alert(err?.response?.data?.message || "An error occurred while placing your order.");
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
                {t.order_confirmed || "Order Successful"}
              </h1>
              <p className="text-white/80 text-sm font-medium animate-stagger-1 max-w-[280px] mx-auto leading-relaxed">
                {t.monthly_order_confirmed_desc || "Your monthly subscription order has been processed securely."}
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
                ₹{((cartData?.totalamount || 0) + shippingCharges).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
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

              <div className="grid grid-cols-2 gap-3 mt-1">
                <Link
                  href="/my-account"
                  onClick={() => localStorage.setItem("activeTab", "orders")}
                  className="w-full py-3.5 bg-white border border-gray-200 text-gray-600 text-[10px] font-bold tracking-widest uppercase flex items-center justify-center hover:bg-gray-50 hover:text-gray-900 transition-colors rounded-xl"
                >
                  Normal Orders
                </Link>

                <Link
                  href="/my-account"
                  onClick={() => localStorage.setItem("activeTab", "monthly-orders")}
                  className="w-full py-3.5 bg-gray-900 text-white text-[10px] font-bold tracking-widest uppercase flex items-center justify-center hover:bg-black transition-colors shadow-sm rounded-xl"
                >
                  Monthly Orders
                </Link>
              </div>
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
          {/* Left Column - Monthly Items Rows & Delivery Address */}
          <div className="lg:col-span-8 space-y-10">
            {/* Monthly Plan Items List (Reference Style) */}
            <div>
              {!cartData?.items || cartData.items.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-stone-200 rounded-2xl bg-[#F7F8F9]">
                  <p className="text-sm font-semibold text-stone-700 mb-3">
                    {t.checkout?.no_monthly_items ||
                      "No monthly plan items selected"}
                  </p>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--olive)] text-white text-xs font-bold hover:bg-[var(--olive-dark)] transition-colors"
                  >
                    {t.checkout?.open_calculator || "Open Monthly Calculator"}
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-stone-200/80">
                  {cartData.items.map((item, idx) => {
                    const itemImage = item.productimage?.startsWith("http")
                      ? item.productimage
                      : `${IMAGE_URL || ""}${item.productimage}`;
                    const totalKg = item.totalquantitykg || 0;
                    const lineTotal = item.calcultedprice || 0;
                    const perKg =
                      totalKg > 0
                        ? lineTotal / totalKg
                        : item.sellingprice || item.price || 0;

                    return (
                      <div
                        key={item.monthlycartid || idx}
                        className="py-5 first:pt-1 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="flex items-start gap-4 sm:gap-5 min-w-0 flex-1">
                          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-stone-50 overflow-hidden shrink-0 border border-stone-200/70">
                            <img
                              src={itemImage || "/placeholder.png"}
                              className="w-full h-full object-cover"
                              alt={item.productname || ""}
                            />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <h3 className="text-base sm:text-lg font-bold text-[#1C2520] leading-snug line-clamp-2">
                              {item.productname}
                            </h3>

                            <p className="text-xs text-stone-600 font-medium tabular-nums">
                              {totalKg} kg × ₹
                              {perKg.toLocaleString("en-IN", {
                                maximumFractionDigits: 2,
                              })}
                              /kg
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              <span className="bg-[#F3F4F6] text-stone-600 text-[11px] font-medium px-2.5 py-0.5 rounded-md">
                                {t.checkout?.family_label || "Family"}:{" "}
                                {item.familymembers}
                              </span>
                              <span className="bg-[#F3F4F6] text-stone-600 text-[11px] font-medium px-2.5 py-0.5 rounded-md">
                                {item.gramsperday}g /{" "}
                                {t.checkout?.days_label || "day"}
                              </span>
                              <span className="bg-[#F3F4F6] text-stone-600 text-[11px] font-medium px-2.5 py-0.5 rounded-md">
                                {item.dayspermonth}{" "}
                                {t.checkout?.days_label || "Days"}
                              </span>
                              <span className="bg-[#F3F4F6] text-stone-600 text-[11px] font-medium px-2.5 py-0.5 rounded-md">
                                {t.checkout?.total || "Total"}: {totalKg} kg
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 pt-1">
                          <span className="text-base font-bold text-[#1C2520] tabular-nums">
                            ₹
                            {lineTotal.toLocaleString("en-IN", {
                              maximumFractionDigits: 2,
                            })}
                          </span>
                          {item.price &&
                            item.price > (item.sellingprice || 0) && (
                              <span className="text-xs text-stone-400 line-through tabular-nums">
                                ₹
                                {(item.price * (totalKg || 1)).toLocaleString(
                                  "en-IN",
                                )}
                              </span>
                            )}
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
                    {t.checkout?.select_monthly_delivery ||
                      "Select where you want your monthly supply delivered"}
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
                              {addr.title || t.checkout?.address || "Address"}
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
                        {t.checkout?.select_address ||
                          "Or choose from all saved addresses"}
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
                    {t.checkout?.saved_addresses || "No saved addresses yet"}
                  </p>
                  <p className="text-xs text-stone-500 mt-1 mb-4">
                    {t.checkout?.select_monthly_delivery ||
                      "Add your delivery address to continue."}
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
                  <h3 className="text-sm font-bold text-[#1C2520] mb-5">
                    {t.checkout?.enter_details || "New Address Details"}
                  </h3>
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
                          placeholder="City Name"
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

          {/* Right Column - Sticky Review Order Details Card */}
          <div className="lg:col-span-4 w-full">
            <div className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_12px_36px_rgba(17,24,39,0.06)] lg:sticky lg:top-36">
              <h2 className="text-lg font-bold tracking-tight text-[#1C2520] mb-4">
                {t.checkout?.review_order_details || "Review Order Details"}
              </h2>

              {/* Soft Rounded Gray Item Summary Box */}
              {cartData?.items && cartData.items.length > 0 && (
                <div className="bg-[#F7F8F9] rounded-xl divide-y divide-stone-200/70 overflow-hidden mb-5">
                  {cartData.items.map((item, idx) => (
                    <div
                      key={item.monthlycartid || idx}
                      className="px-4 py-3 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="text-xs font-medium text-stone-400 tabular-nums pt-0.5 shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1C2520] truncate">
                            {item.productname}
                          </p>
                          <p className="text-[11px] text-stone-500 mt-0.5">
                            {item.gramsperday}g/
                            {t.checkout?.days_label || "day"} ·{" "}
                            {item.dayspermonth}{" "}
                            {t.checkout?.days_label || "days"}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#1C2520] tabular-nums whitespace-nowrap pt-0.5">
                        {item.totalquantitykg}kg = ₹
                        {item.calcultedprice?.toLocaleString("en-IN", {
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals */}
              <div className="space-y-2.5 text-xs sm:text-[13px] pt-1">
                <div className="flex justify-between">
                  <span className="text-stone-500">
                    {t.checkout?.shipping || "Shipping"} (
                    {(
                      cartData?.items?.reduce(
                        (acc, item) => acc + (item.totalquantitykg || 0),
                        0,
                      ) || 0
                    ).toFixed(2)}
                    kg)
                  </span>
                  <span className="font-semibold text-[#1C2520] tabular-nums">
                    {isFetchingShipping
                      ? t.checkout?.processing || "Calculating..."
                      : shippingCharges === 0
                        ? t.checkout?.free || "FREE"
                        : `₹${shippingCharges.toLocaleString("en-IN", {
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
                    {cartData?.totalamount?.toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    }) || 0}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-baseline pt-4 mt-4 border-t border-stone-200 mb-5">
                <span className="text-sm font-bold text-[#1C2520]">
                  {t.checkout?.grand_total ||
                    t.checkout?.total_amount ||
                    "Grand Total"}
                </span>
                <span className="text-xl font-extrabold text-[#1C2520] tabular-nums">
                  ₹
                  {((cartData?.totalamount || 0) + shippingCharges).toLocaleString(
                    "en-IN",
                    { maximumFractionDigits: 2 },
                  )}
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
                    : t.checkout?.place_order || "Place Order"}
                </span>
              </button>

              <p className="text-[11px] text-center text-stone-400 mt-4 leading-relaxed">
                <Lock className="w-3 h-3 inline-block mr-1 -mt-0.5" />
                {t.checkout?.secure_payments || "Safe & Secure Payments"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
