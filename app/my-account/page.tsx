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
        <div className="flex flex-col py-20 items-center justify-center space-y-4">
          <div className="w-9 h-9 border-3 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-400 text-sm font-medium">
            Loading profile...
          </p>
        </div>
      );
    }

    return (
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1C2520] mb-6">
          {t.my_account.edit_profile}
        </h2>

        {/* Personal Information Section (Reference 2-col divided row) */}
        <div className="py-6 border-t border-stone-200/80 grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-4 space-y-1.5">
            <h3 className="text-sm font-bold text-[#1C2520]">
              Personal Information
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Keep your account details updated for order confirmations and personalised hampers.
            </p>
          </div>

          <div className="md:col-span-8">
            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                  {t.my_account.full_name || t.contact_us.full_name}
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none transition-colors text-stone-900 text-sm"
                />
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="px-6 py-2.5 rounded-lg bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {isSavingProfile ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : null}
                  <span>{isSavingProfile ? "Saving..." : t.my_account.save_changes}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Email Section (Reference 2-col divided row) */}
        <div className="py-6 border-t border-stone-200/80 grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-4 space-y-1.5">
            <h3 className="text-sm font-bold text-[#1C2520]">
              E-mail address
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Primary email used for order receipts, tracking notifications, and account alerts.
            </p>
          </div>

          <div className="md:col-span-8">
            <div className="max-w-md">
              <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                {t.my_account.email || t.contact_us.email}
              </label>
              <input
                type="email"
                required
                readOnly
                value={email}
                placeholder="Enter your email"
                className="w-full border border-stone-200 bg-stone-50 text-stone-500 rounded-lg py-2.5 px-3.5 outline-none cursor-not-allowed text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAddresses = () => {
    if (addressView === "add" || addressView === "edit") {
      return (
        <div>
          <button
            type="button"
            onClick={() => setAddressView("list")}
            className="text-xs font-semibold text-stone-500 hover:text-[var(--olive)] mb-4 inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            ← {t.my_account.back_to_addr}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200/80 mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-[#1C2520]">
              {addressView === "add"
                ? t.my_account.add_new_addr
                : t.my_account.edit_addr}
            </h2>
            <button
              type="button"
              onClick={() => setIsMapOpen(true)}
              className="inline-flex items-center gap-2 py-2 px-4 bg-[#F5F7FA] border border-stone-200 hover:border-[var(--olive)] text-stone-800 rounded-lg font-semibold text-xs transition-colors cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[var(--olive)]" />
              <span>Select from Map</span>
            </button>
          </div>

          <form onSubmit={handleSaveAddress} className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                  Address Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Home, Office"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Receiver's Full Name"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="text"
                  placeholder="10-digit Mobile Number"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                  Email Address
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
              <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                Address Line
              </label>
              <textarea
                rows={2}
                placeholder="Flat / House No. / Street Name"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none resize-none text-stone-900 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                  Landmark
                </label>
                <input
                  type="text"
                  placeholder="e.g. Near Water Tank (Optional)"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  placeholder="e.g. Pallipalayam"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-stone-200 bg-white rounded-lg py-2.5 px-3.5 focus:border-[var(--olive)] outline-none text-stone-900 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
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
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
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
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                  Pincode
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
                className="px-6 py-2.5 rounded-lg bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                {addressView === "add"
                  ? t.my_account.save_addr
                  : t.my_account.update_addr}
              </button>
            </div>
          </form>
        </div>
      );
    }

    if (isAddressesLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-9 h-9 border-3 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-400 text-sm font-medium">
            Loading addresses...
          </p>
        </div>
      );
    }

    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200/80 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1C2520]">
              {t.my_account.saved_addresses}
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Manage your saved delivery locations for faster checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAddAddress}
            className="px-4 py-2 bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
          >
            + {t.my_account.add_new}
          </button>
        </div>

        {addresses.length === 0 ? (
          <div className="text-center py-14 space-y-3 bg-[#F5F7FA] rounded-xl border border-dashed border-stone-300">
            <MapPin className="w-6 h-6 text-stone-400 mx-auto" />
            <p className="text-stone-600 text-sm font-medium">
              No saved addresses found.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-200/80">
            {addresses.map((addr) => (
              <div
                key={addr.addressid}
                className="py-5 first:pt-1 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="inline-flex px-2.5 py-0.5 bg-[#F5F7FA] border border-stone-200 text-[10px] font-bold uppercase tracking-wider text-stone-700 rounded-md">
                      {addr.title || "Address"}
                    </span>
                    <h3 className="text-sm font-bold text-[#1C2520]">
                      {addr.fullname}
                    </h3>
                    {addr.mobilenumber && (
                      <span className="text-xs text-stone-500">
                        · {addr.mobilenumber}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-[13px] text-stone-600 leading-relaxed">
                    {addr.addressline}
                    {addr.landmark ? `, ${addr.landmark}` : ""}, {addr.city},{" "}
                    {addr.district}, {addr.state} -{" "}
                    <span className="font-semibold text-stone-900">
                      {addr.pincode}
                    </span>
                  </p>
                  {addr.email && (
                    <p className="text-xs text-stone-400">{addr.email}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenEditAddress(addr)}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 hover:border-[var(--olive)] text-xs font-semibold text-stone-700 hover:text-[var(--olive)] transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      addr.addressid && handleDeleteAddress(addr.addressid)
                    }
                    className="px-3 py-1.5 rounded-lg border border-stone-200 hover:border-red-300 hover:bg-red-50 text-xs font-semibold text-stone-500 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderWishlist = () => (
    <div>
      <div className="pb-5 border-b border-stone-200/80 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-[#1C2520]">
          {t.my_account.wishlist}
        </h2>
        <p className="text-xs text-stone-500 mt-1">
          Saved products ready to move to your cart anytime.
        </p>
      </div>

      {isWishlistLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-9 h-9 border-3 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-400 text-sm font-medium">
            Loading wishlist...
          </p>
        </div>
      ) : wishlist.length === 0 ? (
        <div className="text-center py-14 space-y-4 bg-[#F5F7FA] border border-dashed border-stone-300 rounded-xl">
          <Heart className="w-6 h-6 text-stone-400 mx-auto" />
          <p className="text-stone-600 text-sm font-medium">
            Your wishlist is empty.
          </p>
          <Link
            href="/shop"
            className="inline-block px-5 py-2.5 bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Go to Shop
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-stone-200/80">
          {wishlist.map((item) => {
            const itemImage = item.productimage
              ? item.productimage.startsWith("http")
                ? item.productimage
                : `${IMAGE_URL || ""}${item.productimage}`
              : "/placeholder.png";

            return (
              <div
                key={item.productid}
                className="py-4 first:pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-stone-50 border border-stone-200/70 shrink-0">
                    <img
                      src={itemImage}
                      className="h-full w-full object-cover"
                      alt={item.productname || "item"}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-sm sm:text-base font-bold text-[#1C2520] truncate">
                      {item.productname}
                    </h3>
                    <p className="text-sm font-bold text-[var(--olive)] tabular-nums">
                      ₹{item.sellingprice || item.price}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    disabled={addingToCartId === item.productid}
                    onClick={() =>
                      item.productid &&
                      handleAddToCart(item.productid, "product")
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      item.productid && handleToggleFavorite(item.productid)
                    }
                    aria-label="Remove from wishlist"
                    className="w-9 h-9 rounded-lg border border-stone-200 hover:border-red-300 hover:bg-red-50 flex items-center justify-center text-red-500 transition-colors cursor-pointer"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>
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
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200/80 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1C2520]">
              {t.my_account.order_history}
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Track your current orders and review past purchases.
            </p>
          </div>
          <div className="flex bg-[#F5F7FA] border border-stone-200/80 p-1 rounded-lg w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setOrderHistoryTab("normal")}
              className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                orderHistoryTab === "normal"
                  ? "bg-white text-[var(--olive-dark)] shadow-2xs"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              Normal Orders
            </button>
            <button
              type="button"
              onClick={() => setOrderHistoryTab("monthly")}
              className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                orderHistoryTab === "monthly"
                  ? "bg-white text-[var(--olive-dark)] shadow-2xs"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              Monthly Orders
            </button>
          </div>
        </div>

        {orderHistoryTab === "normal" ? (
          isOrdersLoading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="w-9 h-9 border-3 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
              <p className="text-stone-400 text-sm font-medium">
                Loading orders...
              </p>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-[#F5F7FA] rounded-xl p-12 text-center border border-dashed border-stone-300 flex flex-col items-center justify-center">
              <Package className="w-8 h-8 text-stone-400 mb-3" strokeWidth={1.5} />
              <h3 className="text-base font-bold text-[#1C2520] mb-1">
                No orders found
              </h3>
              <p className="text-stone-500 mb-6 text-xs max-w-xs leading-relaxed">
                Looks like you haven&apos;t placed any orders yet. Discover our
                premium collection.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white rounded-lg font-semibold text-xs transition-colors"
              >
                <span>Explore Shop</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-stone-200/80">
              {orders.map((order, index) => {
                const hasItems = order.items && order.items.length > 0;
                const itemName = hasItems
                  ? order.items![0].productname || order.items![0].giftpackname
                  : `Order TRA-QP${order.orderid}0`;
                const totalPaid =
                  Number(order.totalamount) + Number(order?.shippingamount || 0);

                return (
                  <Link
                    key={order.orderid || index}
                    href={`/order-detail?id=${order.orderid}`}
                    className="group py-4 first:pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F5F7FA]/70 px-3 -mx-3 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="relative flex -space-x-3 w-16 shrink-0">
                        {hasItems ? (
                          order.items?.slice(0, 2).map((item, i) => (
                            <div
                              key={i}
                              className="relative w-12 h-12 rounded-lg border border-stone-200 overflow-hidden bg-stone-50"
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
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))
                        ) : (
                          <div className="w-12 h-12 rounded-lg border border-stone-200 bg-stone-50 flex items-center justify-center">
                            <Package className="w-5 h-5 text-stone-300" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#1C2520]">
                            TRA-QP{order.orderid}0
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${getStatusStyles(order.orderstatus)}`}
                          >
                            {order.orderstatus}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-stone-800 truncate group-hover:text-[var(--olive)] transition-colors">
                          {itemName}
                        </p>
                        <p className="text-xs text-stone-500 capitalize">
                          {order.ordertype || "Normal"} Order
                        </p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                      <span className="text-sm font-bold text-[#1C2520] tabular-nums">
                        ₹{totalPaid.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs font-semibold text-stone-500 group-hover:text-[var(--olive)] inline-flex items-center gap-0.5">
                        Details <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        ) : isOrdersLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-9 h-9 border-3 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
            <p className="text-stone-400 text-sm font-medium">
              Loading monthly orders...
            </p>
          </div>
        ) : monthlyOrders.length === 0 ? (
          <div className="bg-[#F5F7FA] rounded-xl p-12 text-center border border-dashed border-stone-300 flex flex-col items-center justify-center">
            <Package className="w-8 h-8 text-stone-400 mb-3" strokeWidth={1.5} />
            <h3 className="text-base font-bold text-[#1C2520] mb-1">
              No monthly orders found
            </h3>
            <p className="text-stone-500 text-xs max-w-xs">
              Looks like you haven&apos;t placed any monthly orders yet.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-200/80">
            {monthlyOrders.map((order, index) => {
              const orderAny = order as any;
              const hasItems = orderAny.items && orderAny.items.length > 0;
              const itemName = hasItems
                ? orderAny.items[0].productname
                : `Monthly Order TRA-QP${order.orderid}0`;
              const totalPaid =
                Number(order.totalamount) + Number(order.shippingamount || 0);

              return (
                <Link
                  key={order.orderid || index}
                  href={`/order-detail?id=${order.orderid}`}
                  className="group py-4 first:pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F5F7FA]/70 px-3 -mx-3 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="relative flex -space-x-3 w-16 shrink-0">
                      {hasItems ? (
                        orderAny.items.slice(0, 2).map((item: any, i: number) => (
                          <div
                            key={i}
                            className="relative w-12 h-12 rounded-lg border border-stone-200 overflow-hidden bg-stone-50"
                          >
                            <img
                              src={
                                item.productimage?.startsWith("http")
                                  ? item.productimage
                                  : `${IMAGE_URL || ""}${item.productimage}`
                              }
                              alt={item.productname || "Product"}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))
                      ) : (
                        <div className="w-12 h-12 rounded-lg border border-stone-200 bg-stone-50 flex items-center justify-center">
                          <Package className="w-5 h-5 text-stone-300" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#1C2520]">
                          TRA-QP{order.orderid}0
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${getStatusStyles(order.orderstatus)}`}
                        >
                          {order.orderstatus}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-stone-800 truncate group-hover:text-[var(--olive)] transition-colors">
                        {itemName}
                      </p>
                      <p className="text-xs text-stone-500 capitalize">
                        {order.ordertype || "Monthly"} Order
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                    <span className="text-sm font-bold text-[#1C2520] tabular-nums">
                      ₹{totalPaid.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs font-semibold text-stone-500 group-hover:text-[var(--olive)] inline-flex items-center gap-0.5">
                      Details <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderMonthlyOrders = () => (
    <div>
      <div className="flex items-center justify-between pb-5 border-b border-stone-200/80 mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-[#1C2520]">
          Monthly Orders
        </h2>
        <span className="px-2.5 py-1 bg-[#F5F7FA] border border-stone-200 text-stone-600 rounded-md text-xs font-semibold">
          {monthlyOrders.length} Orders
        </span>
      </div>

      {isOrdersLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-9 h-9 border-3 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-400 text-sm font-medium">
            Loading monthly orders...
          </p>
        </div>
      ) : monthlyOrders.length === 0 ? (
        <div className="bg-[#F5F7FA] rounded-xl p-12 text-center border border-dashed border-stone-300">
          <Package className="w-8 h-8 text-stone-400 mx-auto mb-3" strokeWidth={1.5} />
          <h3 className="text-base font-bold text-[#1C2520] mb-1">
            No monthly orders found
          </h3>
          <p className="text-stone-500 text-xs max-w-xs mx-auto">
            Looks like you haven&apos;t placed any monthly orders yet.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-stone-200/80">
          {monthlyOrders.map((order, index) => {
            const isDelivered =
              order.orderstatus?.toLowerCase() === "delivered";
            return (
              <Link
                key={order.orderid || index}
                href={`/order-detail?id=${order.orderid}`}
                className="group py-4 first:pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F5F7FA]/70 px-3 -mx-3 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 ${
                      isDelivered
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-amber-50 border-amber-200 text-amber-700"
                    }`}
                  >
                    {isDelivered ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Package className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#1C2520] group-hover:text-[var(--olive)]">
                        Order TRA-QP{order.orderid}0
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider ${getStatusStyles(order.orderstatus)}`}
                      >
                        {order.orderstatus
                          ? order.orderstatus.replace(/_/g, " ")
                          : "Pending"}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {order.orderdate}
                    </p>
                  </div>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                  <span className="text-sm font-bold text-[#1C2520] tabular-nums">
                    ₹
                    {(
                      Number(order.totalamount) +
                      Number(order.shippingamount || 0)
                    ).toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs font-semibold text-stone-500 group-hover:text-[var(--olive)] inline-flex items-center gap-0.5">
                    Details <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderWallet = () => {
    if (isWalletLoading) {
      return (
        <div className="flex flex-col py-20 items-center justify-center space-y-4">
          <div className="w-9 h-9 border-3 border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-400 text-sm font-medium">
            Loading reward points...
          </p>
        </div>
      );
    }

    return (
      <div>
        <div className="pb-5 border-b border-stone-200/80 mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1C2520]">
              {t.my_account.wallet_coupons || "Reward Points"}
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Manage your loyalty balance and points activity.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-7 p-6 rounded-xl bg-[#F5F7FA] border border-stone-200/80 flex flex-col justify-between">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-white border border-stone-200 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-[var(--olive)]" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1C2520]">Total Balance</p>
                <p className="text-[11px] text-stone-500">Tradizions Rewards</p>
              </div>
            </div>

            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-4xl font-bold text-[#1C2520] tabular-nums">
                {walletPoints.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                PTS
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                className="px-4 py-2 rounded-lg bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Redeem Points
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded-lg bg-white border border-stone-200 hover:border-stone-300 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                View Statements
              </button>
            </div>
          </div>

          <div className="md:col-span-5 p-6 rounded-xl border border-stone-200/80 bg-white">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-4">
              Quick Stats
            </h3>
            <div className="divide-y divide-stone-200/80 text-xs sm:text-[13px]">
              <div className="py-3 first:pt-0 flex justify-between">
                <span className="text-stone-500">Earned this month</span>
                <span className="font-bold text-[#1C2520]">+450 PTS</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-stone-500">Redeemed</span>
                <span className="font-bold text-[#1C2520]">-120 PTS</span>
              </div>
              <div className="py-3 last:pb-0 flex justify-between items-center">
                <span className="text-stone-500">Tier Status</span>
                <span className="text-[11px] font-bold text-[var(--olive-dark)] bg-[var(--olive)]/10 px-2.5 py-0.5 rounded-md">
                  Silver
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-[#F5F7FA] py-8 md:py-10 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Clean Breadcrumb + Page Title (Reference Style) */}
        <div className="mb-7">
          <div className="flex items-center gap-1.5 text-xs font-medium text-stone-400">
            <Link href="/" className="hover:text-stone-700 transition-colors">
              {t.home || "Home"}
            </Link>
            <span>/</span>
            <span className="text-[var(--olive)] font-semibold">
              {t.myAccount || "My Account"}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917] mt-2">
            {t.myAccount || "My Account"}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Navigation Rail (Borderless Clean List) */}
          <aside className="lg:col-span-3 space-y-1">
            <div className="px-3 pb-3 mb-2 border-b border-stone-200/80 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[var(--olive)] text-white flex items-center justify-center font-bold text-xs shrink-0">
                {(username || "T").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1C2520] truncate">
                  {username || "Tradizions User"}
                </p>
                <p className="text-[11px] text-stone-500 truncate">
                  {email || ""}
                </p>
              </div>
            </div>

            <nav className="flex flex-col gap-0.5">
              {[
                { id: "profile", icon: User, label: t.my_account.edit_profile },
                {
                  id: "orders",
                  icon: Package,
                  label: t.my_account.order_history,
                },
                { id: "wishlist", icon: Heart, label: t.my_account.wishlist },
                {
                  id: "wallet",
                  icon: Wallet,
                  label: t.my_account.wallet_coupons,
                },
              ].map(({ id, icon: Icon, label }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                      isActive
                        ? "bg-white text-[var(--olive-dark)] font-semibold shadow-2xs"
                        : "text-stone-600 hover:bg-white/60 hover:text-stone-900 font-medium"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-[var(--olive)]" : "text-stone-400"
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setActiveTab("addresses");
                  setAddressView("list");
                }}
                className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
                  activeTab === "addresses"
                    ? "bg-white text-[var(--olive-dark)] font-semibold shadow-2xs"
                    : "text-stone-600 hover:bg-white/60 hover:text-stone-900 font-medium"
                }`}
              >
                <MapPin
                  className={`w-4 h-4 shrink-0 ${
                    activeTab === "addresses"
                      ? "text-[var(--olive)]"
                      : "text-stone-400"
                  }`}
                />
                <span className="truncate">{t.my_account.saved_addresses}</span>
              </button>

              <div className="h-px w-full bg-stone-200/80 my-2" />

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50/80 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>{t.my_account.logout}</span>
              </button>
            </nav>
          </aside>

          {/* Right White Content Panel */}
          <div className="lg:col-span-9 bg-white rounded-2xl border border-stone-200/80 shadow-2xs p-6 sm:p-10 min-h-[540px]">
            {activeTab === "profile" && renderProfileForm()}
            {activeTab === "addresses" && renderAddresses()}
            {activeTab === "wishlist" && renderWishlist()}
            {activeTab === "orders" && renderOrders()}
            {activeTab === "gift-orders" && renderOrders()}
            {activeTab === "monthly-orders" && renderMonthlyOrders()}
            {activeTab === "wallet" && renderWallet()}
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
