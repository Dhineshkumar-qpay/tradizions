"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Package,
  MapPin,
  Heart,
  ShoppingCart,
  LogOut,
  ChevronRight,
  Zap,
  Users,
  Wallet,
  Check,
  Calendar,
} from "lucide-react";
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";
import { API } from "@/service/api_service";
import { API_ROUTES, IMAGE_URL } from "@/routes/api_routes";
import { FavouriteProductModel, FavouriteProduct } from "@/models/cart_model";
import { ProfileModel } from "@/models/auth_model";
import { OrdersModel, OrdersData } from "@/models/order_item_model";
import { Datum } from "@/models/calculator_model";
import { AddressModel, AddressData } from "@/models/address_model";
import { ProfileData } from "@/models/auth_model";
import locationDataRaw from "../../public/location/india_states_districts.json";
import SearchableDropdown from "@/components/SearchableDropdown";
import AddressMapSidebar from "@/components/AddressMapSidebar";
const locationData: Record<string, string[]> = locationDataRaw as any;

const translations: Record<string, any> = {
  EN: en,
  TA: ta,
  HI: hi,
};

const getStatusStyles = (status: string | undefined) => {
  const s = (status || "").toLowerCase();
  switch (s) {
    case "delivered":
      return "bg-[#D1FAE5] text-[#10B981] border-[#10B981]";
    case "confirmed":
      return "bg-[#DBEAFE] text-[#3B82F6] border-[#3B82F6]";
    case "pending":
      return "bg-[#FEF3C7] text-[#F59E0B] border-[#F59E0B]";
    case "awb_assigned":
    case "pickup_scheduled":
    case "picked_up":
    case "in_transit":
    case "out_for_delivery":
    case "shipped":
      return "bg-[#EDE9FE] text-[#8B5CF6] border-[#8B5CF6]";
    case "cancelled":
      return "bg-[#FEE2E2] text-[#EF4444] border-[#EF4444]";
    default:
      return "bg-stone-50 text-stone-600 border-stone-100";
  }
};

export default function ProfilePage() {
  const [mobile, setMobile] = useState("");
  const router = useRouter();
  const [selectedLang, setSelectedLang] = useState("EN");
  const [wishlist, setWishlist] = useState<FavouriteProduct[]>([]);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [addingToCartId, setAddingToCartId] = useState<number | null>(null);

  const [orders, setOrders] = useState<OrdersData[]>([]);
  const [monthlyOrders, setMonthlyOrders] = useState<Datum[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [walletPoints, setWalletPoints] = useState<number>(0);
  const [isWalletLoading, setIsWalletLoading] = useState(false);

  const fetchWallet = async () => {
    setIsWalletLoading(true);
    try {
      const response = await API.get(API_ROUTES.GET_WALLET_BALANCE);
      if (response.status === 200) {
        setWalletPoints(response.data?.wallet?.points || 0);
      }
    } catch (err) {
      console.error("Error fetching wallet balance:", err);
    } finally {
      setIsWalletLoading(false);
    }
  };

  // Address States
  const [addresses, setAddresses] = useState<AddressData[]>([]);
  const [profile, setProfileData] = useState<ProfileData | null>(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const fetchProfile = async () => {
    setIsProfileLoading(true);
    try {
      const response = await API.post(API_ROUTES.GETPROFILE);
      if (response.status === 200) {
        const profileModel: ProfileModel = response.data;
        if (profileModel.data) {
          setProfileData(profileModel.data);
          setUsername(profileModel.data.username || "");
          setEmail(profileModel.data.email || "");
          setMobile(profileModel.data.phone || "");
        }
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setIsProfileLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      alert("Please enter your name.");
      return;
    }
    if (!email.trim()) {
      alert("Please enter your email.");
      return;
    }

    setIsSavingProfile(true);
    try {
      const response = await API.post(API_ROUTES.UPDATEPROFILE, {
        username: username,
        email: email,
        phone: mobile,
      });
      if (response.status === 200) {
        alert("Profile updated successfully!");
        fetchProfile();
      } else {
        alert("Failed to update profile.");
      }
    } catch (err: any) {
      console.error("Error updating profile:", err);
      alert(
        err?.response?.data?.message ||
        "An error occurred while updating profile.",
      );
    } finally {
      setIsSavingProfile(false);
    }
  };
  const [isAddressesLoading, setIsAddressesLoading] = useState(false);
  const [statesList, setStatesList] = useState<string[]>(
    Object.keys(locationData),
  );
  const [districtsList, setDistrictsList] = useState<string[]>([]);

  // Address Form States
  const [orderHistoryTab, setOrderHistoryTab] = useState<"normal" | "monthly">(
    "normal",
  );
  const [addressId, setAddressId] = useState<number>(0);
  const [title, setTitle] = useState("");
  const [fullname, setFullname] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [addressEmail, setAddressEmail] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [selectedStateId, setSelectedStateId] = useState<number>(0);
  const [selectedDistrictId, setSelectedDistrictId] = useState<number>(0);
  const [selectedStateName, setSelectedStateName] = useState("");
  const [selectedDistrictName, setSelectedDistrictName] = useState("");
  const [isMapOpen, setIsMapOpen] = useState(false);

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
    setIsAddressesLoading(true);
    try {
      const response = await API.post(API_ROUTES.GETALLADDRESS);
      if (response.status === 200) {
        const addrModel: AddressModel = response.data;
        setAddresses(addrModel.data || []);
      }
    } catch (err) {
      console.error("Error fetching addresses:", err);
    } finally {
      setIsAddressesLoading(false);
    }
  };

  // Location data logic handled locally now
  const handleOpenAddAddress = () => {
    setAddressId(0);
    setTitle("");
    setFullname("");
    setMobileNumber("");
    setAddressEmail("");
    setAddressLine("");
    setLandmark("");
    setCity("");
    setPincode("");
    setSelectedStateId(0);
    setSelectedDistrictId(0);
    setSelectedStateName("");
    setSelectedDistrictName("");
    setDistrictsList([]);
    setAddressView("add");
  };

  const handleOpenEditAddress = (addr: AddressData) => {
    setAddressId(addr.addressid || 0);
    setTitle(addr.title || "");
    setFullname(addr.fullname || "");
    setMobileNumber(addr.mobilenumber || "");
    setAddressEmail(addr.email || "");
    setAddressLine(addr.addressline || "");
    setLandmark(addr.landmark || "");
    setCity(addr.city || "");
    setPincode(addr.pincode || "");
    setSelectedStateId(addr.stateid || 0);
    setSelectedDistrictId(addr.districtid || 0);
    setSelectedStateName(addr.state || "");
    setSelectedDistrictName(addr.district || "");
    if (addr.state) {
      setDistrictsList(locationData[addr.state] || []);
    } else {
      setDistrictsList([]);
    }
    setAddressView("edit");
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullname.trim()) {
      alert("Please enter full name.");
      return;
    }
    if (!mobileNumber.trim()) {
      alert("Please enter mobile number.");
      return;
    }
    if (!addressLine.trim()) {
      alert("Please enter address line.");
      return;
    }
    if (!city.trim()) {
      alert("Please enter city.");
      return;
    }
    if (!pincode.trim()) {
      alert("Please enter pincode.");
      return;
    }
    if (!selectedStateName) {
      alert("Please select a state.");
      return;
    }
    if (!selectedDistrictName) {
      alert("Please select a district.");
      return;
    }

    try {
      const payload = {
        addressid: addressId,
        title: title || "Home",
        fullname: fullname || "Customer",
        mobilenumber: mobileNumber,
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
        alert(
          addressId === 0
            ? "Address added successfully!"
            : "Address updated successfully!",
        );
        fetchAddresses();
        setAddressView("list");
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

  const handleDeleteAddress = async (id: number) => {
    if (!confirm("Are you sure you want to delete this address?")) {
      return;
    }
    try {
      const response = await API.post(API_ROUTES.DELETEADDRESS, {
        addressid: id,
      });
      if (response.status === 200) {
        alert("Address deleted successfully!");
        fetchAddresses();
      } else {
        alert("Failed to delete address.");
      }
    } catch (err: any) {
      console.error("Error deleting address:", err);
      alert(
        err?.response?.data?.message ||
        "An error occurred while deleting address.",
      );
    }
  };

  const fetchWishlist = async () => {
    setIsWishlistLoading(true);
    try {
      const response = await API.post(API_ROUTES.GETFAVOURITE);
      if (response.status === 200) {
        const favModel: FavouriteProductModel = response.data;
        setWishlist(favModel.data || []);
      }
    } catch (err) {
      console.error("Error fetching wishlist:", err);
    } finally {
      setIsWishlistLoading(false);
    }
  };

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

  const handleToggleFavorite = async (productid: number) => {
    handleActionWithLogin(async () => {
      try {
        const response = await API.post(API_ROUTES.ADDFAVOURITE, { productid });
        if (response.status === 200) {
          fetchWishlist();
          window.dispatchEvent(new Event("favoritesUpdated"));
        }
      } catch (err) {
        console.error("Error toggling favorite:", err);
      }
    });
  };

  const handleAddToCart = async (productid: number, itemtype: string) => {
    handleActionWithLogin(async () => {
      setAddingToCartId(productid);
      try {
        const response = await API.post(API_ROUTES.ADDTOCART, {
          bid: 2,
          productid: itemtype == "product" ? productid : null,
          giftid: itemtype == "gift" ? productid : null,
          quantity: 1,
          itemtype: itemtype,
        });
        if (response.status === 200) {
          window.dispatchEvent(new Event("cartUpdated"));
          alert("Product added to cart!");
        }
      } catch (err) {
        console.error("Error adding to cart:", err);
      } finally {
        setAddingToCartId(null);
      }
    });
  };

  const fetchOrders = async (ordertype: string = "normal") => {
    setIsOrdersLoading(true);
    try {
      const response = await API.post(API_ROUTES.GETALLORDERS, {
        ordertype: ordertype,
      });
      console.log(response.data);

      if (response.status === 200) {
        const orderModel: OrdersModel = response.data;
        const rawData = Array.isArray(orderModel.data)
          ? orderModel.data
          : (orderModel.data as any)?.orders || [];
        const parsedOrders = rawData.map((order: any) => {
          let parsedItems = order.items;
          if (typeof parsedItems === "string") {
            try {
              parsedItems = JSON.parse(parsedItems);
            } catch (e) {
              parsedItems = [];
            }
          }
          return { ...order, items: parsedItems };
        });
        setOrders(parsedOrders);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  const fetchMonthlyOrders = async () => {
    setIsOrdersLoading(true);
    try {
      const response = await API.post(API_ROUTES.GETALLORDERS, {
        ordertype: "monthly",
      });
      if (response.status === 200) {
        const orderModel: OrdersModel = response.data;
        const rawData = Array.isArray(orderModel.data)
          ? orderModel.data
          : (orderModel.data as any)?.orders || [];
        const parsedOrders = rawData.map((order: any) => {
          let parsedItems = order.items;
          if (typeof parsedItems === "string") {
            try {
              parsedItems = JSON.parse(parsedItems);
            } catch (e) {
              parsedItems = [];
            }
          }
          return { ...order, items: parsedItems };
        });
        setMonthlyOrders(parsedOrders);
      }
    } catch (err) {
      console.error("Error fetching monthly orders:", err);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  // Left menu state
  const [activeTab, setActiveTab] = useState("profile"); // profile, addresses, wishlist, orders, gift-orders, monthly-orders, subscriptions, referrals, wallet

  useEffect(() => {
    if (activeTab === "wishlist") {
      fetchWishlist();
    } else if (activeTab === "addresses") {
      fetchAddresses();
    } else if (activeTab === "profile") {
      fetchProfile();
    } else if (activeTab === "orders") {
      if (orderHistoryTab === "monthly") {
        fetchMonthlyOrders();
      } else {
        fetchOrders();
      }
    } else if (activeTab === "monthly-orders") {
      fetchMonthlyOrders();
    } else if (activeTab === "wallet") {
      fetchWallet();
    }
  }, [activeTab, orderHistoryTab]);

  const [addressView, setAddressView] = useState("list");

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn");
    if (loggedIn !== "true") {
      window.location.href = "/";
    } else {
      setMobile(localStorage.getItem("userMobile") || "9876543210");
      fetchProfile();
    }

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
  }, [router]);

  const t = translations[selectedLang] || translations["EN"];

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userMobile");
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const renderProfileForm = () => {
    if (isProfileLoading) {
      return (
        <div className="flex flex-col py-20 items-center justify-center space-y-4 animate-fade-in">
          <div className="w-10 h-10 border-4 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-400 text-sm font-medium">
            Loading profile...
          </p>
        </div>
      );
    }

    return (
      <div className="animate-fade-in-up">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {t.my_account.edit_profile}
        </h2>
        <form onSubmit={handleSaveProfile} className="space-y-4 max-w-sm">
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
              {t.my_account.full_name || t.contact_us.full_name}
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name"
              className="w-full border border-gray-200 bg-white focus:bg-white rounded-full py-3 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
              {t.my_account.email || t.contact_us.email}
            </label>
            <input
              type="email"
              required
              readOnly
              value={email}
              placeholder="Enter your email"
              className="w-full border border-gray-100 bg-gray-50 text-gray-400 rounded-lg py-2.5 px-3 outline-none cursor-not-allowed font-medium text-sm"
            />
          </div>
          {/* <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
              {t.my_account.mobile || t.contact_us.mobile}
            </label>
            <input
              type="text"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full border border-gray-200 bg-white focus:bg-white rounded-full py-3 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
            />
          </div> */}
          <button
            type="submit"
            disabled={isSavingProfile}
            className="w-full py-4 rounded-full bg-gradient-to-r from-[var(--olive)] to-[var(--olive-dark)] text-white font-extrabold text-[13px] tracking-widest shadow-[0_10px_30px_rgba(22,163,74,0.25)] hover:shadow-[0_15px_40px_rgba(22,163,74,0.35)] hover:-translate-y-1 active:scale-[0.98] transition-all mt-4 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSavingProfile ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : null}
            {isSavingProfile ? "SAVING..." : t.my_account.save_changes}
          </button>
        </form>
      </div>
    );
  };

  const renderAddresses = () => {
    if (addressView === "add" || addressView === "edit") {
      return (
        <div className="animate-fade-in-right">
          <button
            onClick={() => setAddressView("list")}
            className="text-xs font-bold tracking-widest text-gray-400 hover:text-[var(--olive)] mb-6 flex items-center gap-1 uppercase transition-colors"
          >
            ← {t.my_account.back_to_addr}
          </button>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {addressView === "add"
              ? t.my_account.add_new_addr
              : t.my_account.edit_addr}
          </h2>
          <button
            type="button"
            onClick={() => setIsMapOpen(true)}
            className="mb-6 w-full max-w-sm flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-[var(--olive)] to-[var(--olive-dark)] text-white rounded-full font-bold text-xs uppercase tracking-widest hover:shadow-[0_10px_25px_rgba(22,163,74,0.3)] hover:-translate-y-0.5 transition-all shadow-sm"
          >
            <MapPin className="w-4 h-4" /> Select Address from Map
          </button>
          <form onSubmit={handleSaveAddress} className="space-y-4 max-w-sm">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                Address Title
              </label>
              <input
                type="text"
                placeholder="e.g. Home, Office"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-200 bg-white focus:bg-white rounded-full py-3 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Receiver's Full Name"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                Mobile Number
              </label>
              <input
                type="text"
                placeholder="10-digit Mobile Number"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="Required for order updates"
                value={addressEmail}
                onChange={(e) => setAddressEmail(e.target.value)}
                className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                Address Line
              </label>
              <textarea
                rows={2}
                placeholder="Flat / House No. / Street Name"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all resize-none font-medium text-gray-800 text-sm shadow-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                Landmark
              </label>
              <input
                type="text"
                placeholder="e.g. Near Water Tank (Optional)"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                City
              </label>
              <input
                type="text"
                placeholder="e.g. Pallipalayam"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                State
              </label>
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
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                District
              </label>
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
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                Pincode
              </label>
              <input
                type="text"
                placeholder="6-digit pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-md py-2.5 px-4 focus:ring-2 focus:ring-[var(--olive)]/20 focus:border-[var(--olive)] outline-none transition-all font-medium text-gray-800 text-sm shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="btn-standard w-full rounded-full font-bold text-[13px] tracking-widest shadow-[0_10px_30px_rgba(22,163,74,0.2)] hover:shadow-[0_15px_40px_rgba(22,163,74,0.3)] hover:-translate-y-1 transition-all mt-4"
            >
              {addressView === "add"
                ? t.my_account.save_addr
                : t.my_account.update_addr}
            </button>
          </form>
        </div>
      );
    }

    if (isAddressesLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-20 space-y-4 animate-fade-in">
          <div className="w-10 h-10 border-4 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-400 text-sm font-medium">
            Loading addresses...
          </p>
        </div>
      );
    }

    if (addresses.length === 0) {
      return (
        <div className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              {t.my_account.saved_addresses}
            </h2>
            <button
              onClick={handleOpenAddAddress}
              className="px-5 py-2.5 bg-[var(--olive)]/10 text-[var(--olive)] font-bold text-[11px] tracking-widest rounded-xl hover:bg-[var(--olive)] hover:text-white transition-colors shadow-sm"
            >
              + {t.my_account.add_new}
            </button>
          </div>
          <div className="text-center py-16 space-y-4 bg-white rounded-md border border-gray-200 shadow-sm">
            <div className="w-12 h-12 rounded-sm bg-stone-50 border border-stone-200 flex items-center justify-center text-xl mx-auto">
              📍
            </div>
            <p className="text-gray-500 text-sm font-medium">
              No saved addresses found.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="animate-fade-in-up">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            {t.my_account.saved_addresses}
          </h2>
          <button
            onClick={handleOpenAddAddress}
            className="px-5 py-2.5 bg-[var(--olive)]/10 text-[var(--olive)] font-bold text-[11px] tracking-widest rounded-xl hover:bg-[var(--olive)] hover:text-white transition-colors shadow-sm"
          >
            + {t.my_account.add_new}
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {addresses.map((addr) => (
            <div
              key={addr.addressid}
              className="p-5 rounded-[28px] border border-black/5 bg-white/80 backdrop-blur-sm relative group transition-all hover:shadow-[0_15px_40px_rgba(0,0,0,0.06)] hover:border-[var(--olive)]/20 cursor-pointer"
            >
              <div className="absolute top-5 right-5 flex items-center gap-3">
                <button
                  onClick={() => handleOpenEditAddress(addr)}
                  className="text-[10px] font-bold tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
                >
                  EDIT
                </button>
                <span className="text-gray-200">|</span>
                <button
                  onClick={() =>
                    addr.addressid && handleDeleteAddress(addr.addressid)
                  }
                  className="text-[10px] font-bold tracking-widest text-gray-400 hover:text-red-600 transition-colors"
                >
                  DELETE
                </button>
              </div>
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-[var(--olive)]/10 text-[var(--olive)] border border-[var(--olive)]/20 text-[10px] font-bold tracking-widest rounded-full mb-3 uppercase">
                  {addr.title || "Address"}
                </span>
                <h3 className="text-sm font-bold text-gray-900 leading-tight">
                  {addr.fullname}
                </h3>
                <p className="text-xs font-bold text-gray-500 mt-1">
                  {addr.mobilenumber}
                </p>
                <p className="text-xs font-normal text-gray-400 mt-1">
                  {addr.email}
                </p>
              </div>
              <div className="border-t border-dashed border-gray-200 my-4"></div>
              <p className="text-sm font-medium text-gray-600 leading-relaxed">
                {addr.addressline}
                {addr.landmark && (
                  <>
                    <br />
                    <span className="text-gray-400">
                      Landmark: {addr.landmark}
                    </span>
                  </>
                )}
                <br />
                {addr.city}, {addr.district}
                <br />
                {addr.state} -{" "}
                <span className="font-bold text-gray-900">{addr.pincode}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderWishlist = () => (
    <div className="animate-fade-in-up">
      <h2 className="text-2xl font-bold text-gray-900 mb-8">
        {t.my_account.wishlist}
      </h2>
      {isWishlistLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-10 h-10 border-4 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-400 text-sm font-medium">
            Loading wishlist...
          </p>
        </div>
      ) : wishlist.length === 0 ? (
        <div className="text-center py-16 space-y-4 bg-white border border-gray-200 rounded-md shadow-sm">
          <div className="w-12 h-12 rounded-sm bg-stone-50 border border-stone-200 flex items-center justify-center text-xl mx-auto">
            ❤️
          </div>
          <p className="text-stone-500 text-sm font-medium">
            Your wishlist is empty.
          </p>
          <Link
            href="/shop"
            className="inline-block px-6 py-2 bg-[var(--olive-dark)] hover:bg-[var(--olive)] text-white text-xs font-bold tracking-widest uppercase rounded-sm transition-colors"
          >
            Go to Shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item) => {
            const itemImage = item.productimage
              ? item.productimage.startsWith("http")
                ? item.productimage
                : `${IMAGE_URL || ""}${item.productimage}`
              : "/placeholder.png";

            return (
              <div
                key={item.productid}
                className="group relative bg-white rounded-[24px] p-4 border border-black/5 hover:shadow-[0_15px_40px_rgba(0,0,0,0.06)] hover:border-[var(--olive)]/20 transition-all flex flex-col shadow-sm"
              >
                <div className="relative aspect-[4/5] w-full rounded-sm overflow-hidden bg-stone-50 border border-stone-100 mb-4">
                  <img
                    src={itemImage}
                    className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700"
                    alt={item.productname || "item"}
                  />
                  <div className="absolute top-3 right-3 z-10">
                    <button
                      onClick={() =>
                        item.productid && handleToggleFavorite(item.productid)
                      }
                      className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-red-500 hover:bg-red-50 hover:scale-110 transition-all shadow-sm cursor-pointer border-0"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 flex flex-col">
                  <h3 className="text-sm font-bold text-gray-900 group-hover:text-[var(--olive)] transition-colors line-clamp-1 mb-1">
                    {item.productname}
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-1 mb-3">
                    Premium handcrafted tradition
                  </p>
                  <div className="mt-auto flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-[var(--olive)]">
                        ₹{item.sellingprice || item.price}
                      </span>
                    </div>
                    <button
                      disabled={addingToCartId === item.productid}
                      onClick={() =>
                        item.productid &&
                        handleAddToCart(item.productid, "product")
                      }
                      className="w-9 h-9 rounded-full border border-black/5 bg-white flex items-center justify-center text-gray-500 hover:text-[var(--olive)] hover:border-[var(--olive)]/30 hover:shadow-md transition-all cursor-pointer disabled:opacity-50"
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderOrders = () => {
    return (
      <div className="animate-fade-in-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            {t.my_account.order_history}
          </h2>
          <div className="flex bg-stone-100 p-1 rounded-xl w-full sm:w-auto">
            <button
              onClick={() => setOrderHistoryTab("normal")}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-[11px] font-black tracking-widest uppercase transition-all ${orderHistoryTab === "normal"
                ? "bg-white text-[var(--olive)] shadow-sm"
                : "text-stone-500 hover:text-stone-700"
                }`}
            >
              Normal Orders
            </button>
            <button
              onClick={() => setOrderHistoryTab("monthly")}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-[11px] font-black tracking-widest uppercase transition-all ${orderHistoryTab === "monthly"
                ? "bg-white text-[var(--olive)] shadow-sm"
                : "text-stone-500 hover:text-stone-700"
                }`}
            >
              Monthly Orders
            </button>
          </div>
        </div>

        {orderHistoryTab === "normal" ? (
          isOrdersLoading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="w-10 h-10 border-4 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
              <p className="text-stone-400 text-sm font-medium">
                Loading orders...
              </p>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-md p-12 text-center border border-gray-200 shadow-sm flex flex-col items-center justify-center min-h-[40vh]">
              <div className="w-16 h-16 bg-stone-50 rounded-sm flex items-center justify-center mb-6 border border-stone-200">
                <Package className="w-8 h-8 text-stone-300" strokeWidth={1.5} />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2 tracking-tight">
                No orders found
              </h3>
              <p className="text-gray-500 mb-8 font-medium text-sm max-w-xs mx-auto leading-relaxed">
                Looks like you haven't placed any orders yet. Discover our
                premium collection.
              </p>

              <Link
                href="/shop"
                className="flex items-center justify-center gap-2 px-6 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-sm font-bold text-[11px] uppercase tracking-widest transition-colors w-fit mx-auto"
              >
                Explore Shop
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {orders.map((order, index) => {
                return (
                  <Link
                    key={order.orderid || index}
                    href={`/order-detail?id=${order.orderid}`}
                    className="group flex items-center gap-4 p-4 rounded-[20px] bg-white border border-black/5 hover:border-[var(--olive)]/20 hover:shadow-[0_10px_30px_rgba(0,0,0,0.06)] transition-all shadow-sm"
                  >
                    {(() => {
                      const hasItems = order.items && order.items.length > 0;
                      const itemName = hasItems
                        ? order.items![0].productname ||
                        order.items![0].giftpackname
                        : `Order TRA-QP${order.orderid}0`;

                      return (
                        <>
                          <div className="relative flex -space-x-3 w-20 shrink-0">
                            {hasItems ? (
                              order.items?.slice(0, 3).map((item, i) => (
                                <div
                                  key={i}
                                  className="relative w-12 h-12 rounded-sm border border-stone-200 overflow-hidden bg-stone-50 z-10 hover:z-20 transition-all hover:scale-105"
                                >
                                  <img
                                    src={
                                      item.productimage?.startsWith("http")
                                        ? item.productimage
                                        : `${IMAGE_URL || ""}${item.productimage || item.giftpackimage}`
                                    }
                                    alt={
                                      item.productname ||
                                      item.giftpackname ||
                                      "Product"
                                    }
                                    className="w-full h-full object-cover mix-blend-multiply"
                                  />
                                </div>
                              ))
                            ) : (
                              <div className="w-12 h-12 rounded-sm border border-stone-200 bg-stone-50 flex items-center justify-center">
                                <Package className="w-5 h-5 text-stone-300" />
                              </div>
                            )}
                            {hasItems && order.items!.length > 3 && (
                              <div className="relative w-12 h-12 rounded-sm border border-stone-200 bg-stone-100 flex items-center justify-center z-0 text-[10px] font-bold text-stone-600">
                                +{order.items!.length - 3}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col justify-between h-full py-0.5">
                            <div>
                              <div className="flex justify-between items-start gap-3 mb-1">
                                <h4
                                  className="text-[13px] font-bold text-gray-900 truncate group-hover:text-[var(--olive)] transition-colors"
                                  title={itemName}
                                >
                                  ORD : TRA-QP{order.orderid}0
                                </h4>

                                <p className="text-[13px] font-black text-[var(--olive)] whitespace-nowrap">
                                  ₹{Number(order.totalamount) + Number(order?.shippingamount || 0)}
                                </p>
                              </div>
                              <h4
                                className="text-[13px] font-semibold text-gray-900 truncate group-hover:text-[var(--olive)] transition-colors"
                                title={itemName}
                              >
                                {itemName}
                              </h4>
                              <p className="text-[11px] text-gray-500 font-medium truncate mb-2.5 capitalize">
                                {order.ordertype || "Normal"}
                              </p>
                            </div>
                            <div className="flex items-center justify-between">
                              <div
                                className={`inline-flex items-center px-2 py-1 rounded-md border ${getStatusStyles(order.orderstatus)}`}
                              >
                                <span className="text-[9px] font-bold tracking-widest uppercase">
                                  {order.orderstatus}
                                </span>
                              </div>
                              <span className="text-[10px] font-bold text-gray-500 group-hover:text-gray-900 transition-colors uppercase tracking-widest flex items-center gap-0.5">
                                Details <ChevronRight className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </Link>
                );
              })}
            </div>
          )
        ) : isOrdersLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-10 h-10 border-4 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
            <p className="text-stone-400 text-sm font-medium">
              Loading monthly orders...
            </p>
          </div>
        ) : monthlyOrders.length === 0 ? (
          <div className="bg-white rounded-md p-12 text-center border border-gray-200 shadow-sm flex flex-col items-center justify-center min-h-[40vh]">
            <div className="w-16 h-16 bg-stone-50 rounded-sm flex items-center justify-center mb-6 border border-stone-200">
              <Package className="w-8 h-8 text-stone-300" strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No monthly orders found
            </h3>
            <p className="text-gray-500 mb-8 font-medium text-sm max-w-xs mx-auto">
              Looks like you haven't placed any monthly orders yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {monthlyOrders.map((order, index) => {
              return (
                <Link
                  key={order.orderid || index}
                  href={`/order-detail?id=${order.orderid}`}
                  className="group flex items-center gap-4 p-4 rounded-md bg-white border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all"
                >
                  {(() => {
                    const orderAny = order as any;
                    const hasItems =
                      orderAny.items && orderAny.items.length > 0;
                    const itemName = hasItems
                      ? orderAny.items[0].productname
                      : `Monthly Order TRA-QP${order.orderid}0`;

                    return (
                      <>
                        <div className="relative flex -space-x-3 w-20 shrink-0">
                          {hasItems ? (
                            orderAny.items
                              .slice(0, 3)
                              .map((item: any, i: number) => (
                                <div
                                  key={i}
                                  className="relative w-12 h-12 rounded-sm border border-stone-200 overflow-hidden bg-stone-50 z-10 hover:z-20 transition-all hover:scale-105"
                                >
                                  <img
                                    src={
                                      item.productimage?.startsWith("http")
                                        ? item.productimage
                                        : `${IMAGE_URL || ""}${item.productimage}`
                                    }
                                    alt={item.productname || "Product"}
                                    className="w-full h-full object-cover mix-blend-multiply"
                                  />
                                </div>
                              ))
                          ) : (
                            <div className="w-12 h-12 rounded-sm border border-stone-200 bg-stone-50 flex items-center justify-center">
                              <Package className="w-5 h-5 text-stone-300" />
                            </div>
                          )}
                          {hasItems && orderAny.items.length > 3 && (
                            <div className="relative w-12 h-12 rounded-sm border border-stone-200 bg-stone-100 flex items-center justify-center z-0 text-[10px] font-bold text-stone-600">
                              +{orderAny.items.length - 3}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between h-full py-0.5">
                          <div>
                            <div className="flex justify-between items-start gap-3 mb-1">
                              <h4
                                className="text-[13px] font-bold text-gray-900 truncate group-hover:text-[var(--olive)] transition-colors"
                                title={itemName}
                              >
                                {itemName}
                              </h4>
                              <p className="text-[13px] font-black text-[var(--olive)] whitespace-nowrap">
                                ₹{Number(order.totalamount) + Number(order.shippingamount || 0)}
                              </p>
                            </div>
                            <p className="text-[11px] text-gray-500 font-medium truncate mb-2.5 capitalize">
                              {order.ordertype || "Monthly"} • Order TRA-QP{order.orderid}0
                            </p>
                          </div>
                          <div className="flex items-center justify-between">
                            <div
                              className={`inline-flex items-center px-2 py-1 rounded-md border ${getStatusStyles(order.orderstatus)}`}
                            >
                              <span className="text-[9px] font-bold tracking-widest uppercase">
                                {order.orderstatus}
                              </span>
                            </div>
                            <span className="text-[10px] font-bold text-gray-500 group-hover:text-gray-900 transition-colors uppercase tracking-widest flex items-center gap-0.5">
                              Details <ChevronRight className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderMonthlyOrders = () => (
    <div className="animate-fade-in-up">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-stone-900 tracking-tight">
          Monthly Orders
        </h2>
        <span className="px-3 py-1 bg-stone-100 text-stone-600 rounded-lg text-xs font-bold tracking-widest uppercase">
          {monthlyOrders.length} Orders
        </span>
      </div>

      {isOrdersLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-10 h-10 border-4 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-400 text-sm font-medium">
            Loading monthly orders...
          </p>
        </div>
      ) : monthlyOrders.length === 0 ? (
        <div className="bg-[#faf9f6] rounded-[2rem] p-12 text-center border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] relative overflow-hidden flex flex-col items-center justify-center min-h-[40vh]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[var(--olive)]/5 rounded-full blur-3xl -z-10" />
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mb-6 border border-gray-100 shadow-sm relative group">
            <Package className="w-8 h-8 text-stone-300" strokeWidth={1.5} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            No monthly orders found
          </h3>
          <p className="text-gray-500 mb-8 font-medium text-sm max-w-xs mx-auto">
            Looks like you haven't placed any monthly orders yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {monthlyOrders.map((order, index) => {
            const isDelivered =
              order.orderstatus?.toLowerCase() === "delivered";
            return (
              <Link
                key={order.orderid || index}
                href={`/order-detail?id=${order.orderid}`}
                className="group relative bg-white rounded-2xl p-4 border border-stone-200 hover:border-[var(--olive)]/30 hover:shadow-[0_8px_20px_rgb(0,0,0,0.04)] transition-all duration-300 flex flex-col overflow-hidden"
              >
                {/* Decorative background accent */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--olive)]/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-[var(--olive)]/10 transition-colors pointer-events-none" />

                <div className="relative z-10 flex flex-col h-full">
                  {/* Order Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-stone-50 rounded-md border border-stone-100 mb-2">
                        <Calendar className="w-3 h-3 text-[var(--olive)]" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-stone-500">
                          {order.orderdate}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-stone-900 group-hover:text-[var(--olive)] transition-colors">
                        Order TRA-QP{order.orderid}0
                      </h4>
                    </div>
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center border shadow-sm ${isDelivered ? "bg-emerald-50 border-emerald-100 text-emerald-600" : "bg-amber-50 border-amber-100 text-amber-600"}`}
                    >
                      {isDelivered ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Package className="w-4 h-4" />
                      )}
                    </div>
                  </div>

                  {/* Order Price & Status */}
                  <div className="mt-auto pt-4 border-t border-dashed border-stone-200">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest mb-1">
                          Total Amount
                        </p>
                        <p className="text-xl font-black text-stone-900">
                          ₹{Number(order.totalamount) + Number(order.shippingamount || 0)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black text-stone-400 group-hover:text-[var(--olive)] transition-colors uppercase tracking-widest">
                            Details
                          </span>
                          <div className="w-5 h-5 rounded-full bg-stone-50 group-hover:bg-[var(--olive)]/10 flex items-center justify-center transition-colors">
                            <ChevronRight className="w-3 h-3 text-stone-400 group-hover:text-[var(--olive)]" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <div
                        className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${getStatusStyles(order.orderstatus)}`}
                      >
                        {order.orderstatus ? order.orderstatus.replace(/_/g, ' ') : "Pending"}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderSubscriptionManagement = () => (
    <div className="animate-fade-in-up">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {t.my_account.subscriptions}
      </h2>
      <div className="p-5 rounded-[1.5rem] bg-white border border-stone-100 shadow-sm relative overflow-hidden group">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[var(--olive)]/10 text-[var(--olive)] text-[8px] font-black uppercase tracking-wider">
              <Zap className="w-2.5 h-2.5 fill-current" /> Active Plan
            </div>
            <h3 className="text-lg font-bold text-gray-900">
              Premium Health Plan
            </h3>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-[var(--olive)]">
                ₹4,999
              </span>
              <span className="text-[9px] text-gray-400 font-bold uppercase">
                / mo
              </span>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <button className="flex-1 sm:px-4 py-2 rounded-xl bg-[var(--olive)] text-white font-bold text-[9px] uppercase tracking-widest shadow-sm hover:shadow-md transition-all">
              BILLING
            </button>
            <button className="flex-1 sm:px-4 py-2 rounded-xl bg-stone-50 text-gray-400 font-bold text-[9px] uppercase tracking-widest hover:bg-red-50 hover:text-red-500 transition-all">
              CANCEL
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderReferrals = () => (
    <div className="animate-fade-in-up">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {t.my_account.referral_rewards}
      </h2>
      <div className="p-5 rounded-[1.5rem] bg-indigo-50/50 border border-indigo-100 flex items-center gap-5">
        <div className="w-16 h-16 rounded-xl bg-white shadow-sm flex items-center justify-center text-indigo-600 shrink-0">
          <Users className="w-8 h-8" />
        </div>
        <div className="flex-1 space-y-2">
          <h3 className="text-base font-bold text-gray-900">
            {t.my_account.invite_earn}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-indigo-600 bg-white px-2 py-1 rounded-lg border border-indigo-100 tracking-wider">
              TRAD-REF-2026
            </span>
            <button className="text-[9px] font-black text-gray-400 hover:text-indigo-600 uppercase tracking-widest transition-colors">
              Copy Link
            </button>
          </div>
        </div>
        <div className="hidden sm:block text-right">
          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">
            Earned
          </p>
          <p className="text-lg font-black text-indigo-600">₹6,000</p>
        </div>
      </div>
    </div>
  );

  const renderWallet = () => {
    if (isWalletLoading) {
      return (
        <div className="flex flex-col py-20 items-center justify-center space-y-4 animate-fade-in">
          <div className="w-10 h-10 border-4 border-gray-800 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm font-medium">
            Loading reward points...
          </p>
        </div>
      );
    }

    return (
      <div className="animate-fade-in-up">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
              {t.my_account.wallet_coupons || "Reward Points"}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage your loyalty points and rewards
            </p>
          </div>
          <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900 transition-colors">
            History <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Corporate Points Card */}
          <div className="lg:col-span-2 relative p-8 rounded-xl bg-white border border-gray-200 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start mb-12">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-gray-50 border border-gray-100 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-gray-700" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Total Balance
                  </h3>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mt-0.5">
                    Tradizions Corporate
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded bg-green-50 border border-green-100 text-green-700">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <span className="text-[10px] font-bold uppercase tracking-widest">
                  Active
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-end gap-3 mb-6">
                <h3 className="text-5xl font-black tracking-tight text-gray-900 leading-none">
                  {walletPoints.toLocaleString()}
                </h3>
                <span className="text-sm font-bold text-gray-400 tracking-widest uppercase mb-1">
                  PTS
                </span>
              </div>

              <div className="flex gap-3">
                <button className="px-6 py-3 rounded bg-[var(--orange)] hover:bg-[var(--orange)/80] text-white text-[11px] font-bold tracking-widest uppercase transition-colors shadow-sm">
                  Redeem Points
                </button>
                <button className="px-6 py-3 rounded bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 text-[11px] font-bold tracking-widest uppercase transition-colors">
                  View Statements
                </button>
              </div>
            </div>
          </div>

          {/* Side Stats Card */}
          <div className="relative p-6 rounded-xl bg-gray-50 border border-gray-200 flex flex-col justify-between gap-6">
            <div>
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                Quick Stats
              </h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                  <span className="text-sm text-gray-600 font-medium">
                    Earned this month
                  </span>
                  <span className="text-sm font-bold text-gray-900">
                    +450 PTS
                  </span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                  <span className="text-sm text-gray-600 font-medium">
                    Redeemed
                  </span>
                  <span className="text-sm font-bold text-gray-900">
                    -120 PTS
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 font-medium">
                    Tier Status
                  </span>
                  <span className="text-xs font-bold text-[var(--olive)] uppercase tracking-widest bg-[var(--olive)]/10 px-2 py-1 rounded">
                    Silver
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded border border-gray-200 bg-white shadow-sm flex items-start gap-3">
              <Zap className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-gray-900 mb-1">
                  Earn 2x Points
                </p>
                <p className="text-[10px] text-gray-500 leading-relaxed">
                  Upgrade to Gold Tier by spending ₹5,000 more this year.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[var(--olive)]/5 via-[#f7f6f3] to-[var(--orange)]/5 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row gap-8">
        {/* Left Sidebar Menu */}
        <div className="w-full md:w-72 shrink-0 space-y-5">
          {/* Avatar / User Card */}
          <div className="relative p-6 bg-gradient-to-br from-[var(--olive)] to-[var(--olive-dark)] rounded-[32px] shadow-[0_20px_50px_rgba(22,163,74,0.2)] flex flex-col items-center text-center overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center justify-center border-2 border-white/30 mb-4 shadow-lg">
              <User className="w-9 h-9" />
            </div>
            <h2 className="text-base font-extrabold text-white tracking-tight">
              {username || "Tradizions User"}
            </h2>
            <p className="text-xs text-white/70 mt-1 font-medium">
              {email || ""}
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white/90 text-[9px] font-bold tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />{" "}
              Active Member
            </span>
          </div>

          {/* Nav Menu */}
          <nav className="flex flex-col gap-1 bg-white/80 backdrop-blur-xl rounded-[32px] border border-black/5 shadow-[0_15px_40px_rgba(0,0,0,0.05)] p-3">
            {[
              { id: "profile", icon: User, label: t.my_account.edit_profile },
              {
                id: "orders",
                icon: Package,
                label: t.my_account.order_history,
              },
              // {
              //   id: "subscriptions",
              //   icon: Zap,
              //   label: t.my_account.subscriptions,
              // },
              { id: "wishlist", icon: Heart, label: t.my_account.wishlist },
              // { id: "referrals", icon: Users, label: t.my_account.refer_earn },
              {
                id: "wallet",
                icon: Wallet,
                label: t.my_account.wallet_coupons,
              },
            ].map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl transition-all font-semibold text-sm ${activeTab === id
                  ? "bg-[var(--olive)] text-white shadow-[0_8px_20px_rgba(22,163,74,0.25)]"
                  : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  {label}
                </div>
                {activeTab === id && (
                  <ChevronRight className="w-4 h-4 opacity-70" />
                )}
              </button>
            ))}
            <button
              onClick={() => {
                setActiveTab("addresses");
                setAddressView("list");
              }}
              className={`flex items-center justify-between px-4 py-3 rounded-2xl transition-all font-semibold text-sm ${activeTab === "addresses"
                ? "bg-[var(--olive)] text-white shadow-[0_8px_20px_rgba(22,163,74,0.25)]"
                : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
                }`}
            >
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4" />
                {t.my_account.saved_addresses}
              </div>
              {activeTab === "addresses" && (
                <ChevronRight className="w-4 h-4 opacity-70" />
              )}
            </button>
            <div className="h-px w-full bg-black/5 my-1" />
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl transition-all font-semibold text-sm text-red-500 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" /> {t.my_account.logout}
            </button>
          </nav>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 bg-white/80 backdrop-blur-xl rounded-[40px] border border-black/5 shadow-[0_20px_60px_rgba(0,0,0,0.06)] p-6 sm:p-8 md:p-10 min-h-[600px]">
          {activeTab === "profile" && renderProfileForm()}
          {activeTab === "addresses" && renderAddresses()}
          {activeTab === "wishlist" && renderWishlist()}
          {activeTab === "orders" && renderOrders()}
          {activeTab === "gift-orders" && renderOrders()}
          {activeTab === "monthly-orders" && renderMonthlyOrders()}
          {/* {activeTab === "subscriptions" && renderSubscriptionManagement()} */}
          {/* {activeTab === "referrals" && renderReferrals()} */}
          {activeTab === "wallet" && renderWallet()}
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
