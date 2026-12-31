"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
    <main className="min-h-screen bg-[var(--site-bg)] pt-10 lg:pt-10 pb-20 selection:bg-[var(--olive)] selection:text-white text-[var(--dark-grey)]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Left Column - Forms */}
          <div className="flex-1 space-y-10">
            <div className="bg-white border border-gray-200 rounded-[var(--radius-sm)] p-6 sm:p-10 relative shadow-sm">
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <span className="text-4xl font-extrabold text-gray-200">
                    01
                  </span>
                  <h2 className="text-xl font-extrabold tracking-tight text-gray-900 uppercase">
                    Delivery Address
                  </h2>
                </div>
                <button
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="text-[10px] font-bold text-[var(--olive)] tracking-[0.2em] hover:text-[var(--orange)] uppercase transition-colors cursor-pointer"
                >
                  {showAddressForm ? "Cancel" : "Add New Address"}
                </button>
              </div>

              <div className="space-y-6">
                <div className="border border-[var(--olive)] bg-gray-50 rounded-[var(--radius-sm)] p-6 shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div>
                      <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-widest">
                        Delivery Address
                      </h3>
                      <p className="text-xs text-gray-500 font-bold mt-1">
                        Select where you want your item delivered
                      </p>
                    </div>
                  </div>
                  <div>
                    <SearchableDropdown
                      options={addresses.map((addr) => ({
                        label: `${addr.title}, ${addr.addressline}, ${addr.city}`,
                        value: addr.addressid,
                      }))}
                      value={selectedAddressId}
                      placeholder="Select an address"
                      onChange={(val) => {
                        setSelectedAddressId(Number(val));
                      }}
                    />
                  </div>
                </div>
              </div>

              {showAddressForm && (
                <div className="mt-8 border border-gray-200 rounded-[var(--radius-sm)] p-6 sm:p-8 bg-white animate-fade-in-up shadow-sm">
                  <h3 className="text-xs font-black text-gray-900 mb-6 uppercase tracking-widest">
                    Enter Details
                  </h3>
                  <form onSubmit={handleSaveAddress} className="space-y-5">
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">
                          Title
                        </label>
                        <select
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
                        >
                          <option value="Home">Home</option>
                          <option value="Office">Office</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">
                          Name
                        </label>
                        <input
                          type="text"
                          placeholder="Your Name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        placeholder="10-digit Mobile Number"
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">Email Address</label>
                      <input type="email" required placeholder="Required for order updates" value={addressEmail} onChange={(e) => setAddressEmail(e.target.value)} className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">Address Line</label>
                      <textarea rows={2} placeholder="Flat / House No. / Street Name" value={addressLine} onChange={(e) => setAddressLine(e.target.value)} className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all resize-none font-medium text-gray-800 text-sm shadow-sm" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">Landmark</label>
                      <input type="text" placeholder="e.g. Near Water Tank (Optional)" value={landmark} onChange={(e) => setLandmark(e.target.value)} className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm" />
                    </div>
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">State</label>
                        <SearchableDropdown
                          options={statesList}
                          value={selectedStateName}
                          placeholder="Select State"
                          onChange={(val) => {
                            setSelectedStateName(val);
                            setDistrictsList(locationData[val] || []);
                            setSelectedDistrictName("");
                          }}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">District</label>
                        <SearchableDropdown
                          options={districtsList}
                          value={selectedDistrictName}
                          placeholder="Select District"
                          disabled={!selectedStateName}
                          onChange={(val) => {
                            setSelectedDistrictName(val);
                          }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">City</label>
                        <input type="text" placeholder="City Name" value={city} onChange={(e) => setCity(e.target.value)} className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">Pincode</label>
                        <input type="text" placeholder="6 Digit Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm" />
                      </div>
                    </div>
                    <div className="pt-2">
                      <button type="submit" className="w-full py-4 bg-[var(--olive-dark)] text-white font-bold text-[11px] uppercase tracking-[0.2em] shadow-sm hover:bg-[var(--orange-dark)] transition-colors cursor-pointer">
                        SAVE SECURE ADDRESS
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="w-full lg:w-[420px] shrink-0">
            <div className="bg-white border border-gray-200 p-6 sm:p-8 shadow-sm lg:sticky lg:top-24">
              <h2 className="text-xl font-medium tracking-wide text-[var(--olive-dark)] uppercase mb-8 pb-4 border-b border-gray-100">Order Summary</h2>

              <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2">
                {cartData?.items?.map((item, idx) => {
                  const itemImage = item.productimage?.startsWith("http")
                    ? item.productimage
                    : `${IMAGE_URL || ""}${item.productimage}`;
                  return (
                    <div key={item.monthlycartid || idx} className="flex gap-4 p-4 border border-gray-200 bg-white shadow-sm overflow-hidden">
                      <div className="w-16 h-16 bg-gray-50 overflow-hidden shrink-0 border border-gray-100">
                        <img src={itemImage || "/placeholder.png"} className="w-full h-full object-cover" alt={item.productname || ""} />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <p className="text-[13px] font-bold text-gray-900 truncate">{item.productname}</p>
                        <p className="text-[10px] text-gray-500 mt-1 font-medium leading-relaxed uppercase tracking-wider">
                          Family: <span className="text-[var(--olive-dark)] font-bold">{item.familymembers}</span> |
                          <span className="text-[var(--olive-dark)] font-bold"> {item.gramsperday}g</span>/day |
                          <span className="text-[var(--olive-dark)] font-bold"> {item.dayspermonth}</span> days
                        </p>
                        <div className="flex items-end justify-between mt-2">
                          <div className="flex items-center gap-1">
                            <p className="text-[10px] text-gray-500 bg-gray-50 border border-gray-200 px-2 py-1 font-bold uppercase tracking-widest">Qty: {item.totalquantitykg}kg</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-black text-[var(--olive-dark)]">₹{item.calcultedprice?.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</p>
                            {item.price && item.price > (item.sellingprice || 0) && (
                              <p className="text-[10px] text-gray-400 line-through">₹{item.price * (item.totalquantitykg || 1)}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-gray-100 pt-6 space-y-4 mb-6">
                <div className="flex justify-between items-center text-[var(--dark-grey)]">
                  <span className="text-sm font-medium uppercase tracking-wider">Subtotal</span>
                  <span className="text-sm font-bold text-gray-900">₹{cartData?.totalamount?.toLocaleString("en-IN", { maximumFractionDigits: 2 }) || 0}</span>
                </div>
                <div className="flex justify-between items-center text-[var(--dark-grey)]">
                  <span className="text-sm font-medium uppercase tracking-wider">Shipping ({(cartData?.items?.reduce((acc, item) => acc + (item.totalquantitykg || 0), 0) || 0).toFixed(2)}kg)</span>
                  <span className="text-sm font-bold text-gray-900">{isFetchingShipping ? "Calculating..." : `₹${shippingCharges.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`}</span>
                </div>
                <div className="border-t border-gray-100 my-4" />
                <div className="flex justify-between items-center">
                  <span className="text-base font-bold text-gray-900 uppercase tracking-wider">Total Amount</span>
                  <span className="text-xl font-black text-[var(--olive-dark)]">₹{((cartData?.totalamount || 0) + shippingCharges).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={true}
                className="w-full py-4 bg-[var(--olive-dark)] text-white font-bold text-[12px] uppercase tracking-[0.2em] shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
              >
                {isPlacingOrder ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "PLACE ORDER"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
