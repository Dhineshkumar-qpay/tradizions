"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Truck,
  MapPin,
  CreditCard,
  Download,
  Clock,
  ShieldCheck,
  Gift,
  Check,
  CheckCircle2,
  Users,
  Scale,
  CalendarDays,
  Flame,
  XCircle,
} from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { API } from "@/service/api_service";
import { API_ROUTES, IMAGE_URL } from "@/routes/api_routes";
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";
import { Data } from "@/models/order_item_model";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const translations: Record<string, any> = { EN: en, TA: ta, HI: hi };

const ORDER_STEPS = [
  { key: "pending", label: "Pending", icon: Clock },
  { key: "confirmed", label: "Confirmed", icon: ShieldCheck },
  { key: "pickup_scheduled", label: "Pickup Scheduled", icon: CalendarDays },
  { key: "picked_up", label: "Picked Up", icon: Package },
  { key: "in_transit", label: "In Transit", icon: Truck },
  { key: "out_for_delivery", label: "Out For Delivery", icon: MapPin },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
  { key: "cancelled", label: "Cancelled", icon: XCircle },
];

function StatusPill({ status }: { status?: string }) {
  const s = status?.toLowerCase() || "pending";
  const isDelivered = s === "delivered";
  const isShipped = ["pickup_scheduled", "picked_up", "in_transit", "out_for_delivery", "shipped"].includes(s);
  const isCancelled = s === "cancelled";
  const color = isCancelled
    ? "bg-red-50 text-red-600 border-red-200"
    : isDelivered
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : isShipped
        ? "bg-orange-50 text-[var(--orange)] border-orange-200"
        : "bg-[var(--olive)]/10 text-[var(--olive)] border-[var(--olive)]/25";
  const dot = isCancelled
    ? "bg-red-500"
    : isDelivered
      ? "bg-emerald-500"
      : isShipped
        ? "bg-[var(--orange)] animate-pulse"
        : "bg-[var(--olive)] animate-pulse";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-sm border text-[9px] font-bold uppercase tracking-widest ${color}`}
    >
      <span className={`w-1.5 h-1.5 rounded-sm ${dot}`} />
      {status ? status.replace(/_/g, ' ') : "Pending"}
    </span>
  );
}

function TrackingTimeline({ status, date, updatedDate }: { status?: string, date?: string, updatedDate?: string }) {
  const cur = status?.toLowerCase() || "pending";
  const isCancelled = cur === "cancelled";

  // If cancelled, show steps up to cancelled instead of delivered
  const stepsToShow = isCancelled
    ? ORDER_STEPS.filter(s => s.key !== "delivered")
    : ORDER_STEPS.filter(s => s.key !== "cancelled");

  const curIdx = stepsToShow.findIndex((s) => s.key === cur);

  const getStepDateStr = (stepKey: string, stepIdx: number) => {
    if (!date) return null;
    let d = null;
    if (stepIdx === 0) d = new Date(date);
    else if (stepIdx === curIdx && updatedDate && stepIdx !== 0) d = new Date(updatedDate);

    if (d) {
      const dateStr = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      const timeStr = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
      return { dateStr, timeStr };
    }
    return null;
  };

  return (
    <div className="pt-8 pb-4">
      {/* Desktop */}
      <div className="hidden sm:block relative">
        <div className="absolute left-[16px] right-[104px] top-[15px] h-[2px] bg-gray-200 z-0">
          <div
            className="h-full transition-all duration-1000 ease-out"
            style={{
              width: curIdx >= 0 ? `${(curIdx / (stepsToShow.length - 1)) * 100}%` : "0%",
              background: isCancelled ? "#ef4444" : "#2A8F6A",
            }}
          />
        </div>

        <div className="relative flex z-10 w-full">
          {stepsToShow.map((step, idx) => {
            const done = idx <= curIdx;
            const isCurrent = idx === curIdx;
            const isCancelStep = step.key === "cancelled";
            const isLast = idx === stepsToShow.length - 1;
            const stepDateObj = getStepDateStr(step.key, idx);

            return (
              <div key={step.key} className={`flex flex-col items-start relative z-10 ${isLast ? 'w-[120px]' : 'flex-1'}`}>
                {/* Active Background Box */}
                {isCurrent && (
                  <div className="absolute -top-3 -bottom-3 -left-4 -right-4 bg-[#F2FAF6] rounded-xl -z-10" />
                )}

                {/* Circle */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center mb-3 transition-colors ${done
                    ? isCancelStep
                      ? "bg-red-500"
                      : "bg-[#2A8F6A]"
                    : "bg-gray-200"
                    }`}
                >
                  {done && !isCancelStep ? (
                    <Check className="w-5 h-5 text-white" strokeWidth={3} />
                  ) : done && isCancelStep ? (
                    <XCircle className="w-5 h-5 text-white" strokeWidth={3} />
                  ) : (
                    <Check className="w-5 h-5 text-white" strokeWidth={3} />
                  )}
                </div>

                {/* Text content */}
                <div className={`${isCurrent ? 'text-[#2A8F6A]' : 'text-[#1E293B]'}`}>
                  <span className={`block text-[13px] font-bold leading-tight mb-1`}>
                    {step.label}
                  </span>
                  {stepDateObj && done && (
                    <div className={`text-[12px] font-medium leading-relaxed ${isCurrent ? 'text-[#2A8F6A]' : 'text-slate-500'}`}>
                      <span className="block">{stepDateObj.dateStr}</span>
                      <span className="block uppercase">{stepDateObj.timeStr}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile */}
      <div className="sm:hidden relative pl-4 mt-2 mb-2">
        <div className="absolute left-[31px] top-6 bottom-6 w-[2px] bg-gray-200 z-0">
          <div
            className="w-full transition-all duration-1000 ease-out"
            style={{
              height: curIdx >= 0 ? `${(curIdx / (stepsToShow.length - 1)) * 100}%` : "0%",
              background: isCancelled ? "#ef4444" : "#2A8F6A",
            }}
          />
        </div>
        <div className="space-y-6 relative z-10 flex flex-col w-full">
          {stepsToShow.map((step, idx) => {
            const done = idx <= curIdx;
            const isCurrent = idx === curIdx;
            const isCancelStep = step.key === "cancelled";
            const stepDateObj = getStepDateStr(step.key, idx);
            return (
              <div key={step.key} className="flex items-start gap-4 relative z-10">
                {isCurrent && (
                  <div className="absolute -top-3 -bottom-3 -left-4 -right-4 bg-[#F2FAF6] rounded-xl -z-10" />
                )}

                <div
                  className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center transition-colors ${done
                    ? isCancelStep
                      ? "bg-red-500"
                      : "bg-[#2A8F6A]"
                    : "bg-gray-200"
                    }`}
                >
                  {done && !isCancelStep ? (
                    <Check className="w-5 h-5 text-white" strokeWidth={3} />
                  ) : done && isCancelStep ? (
                    <XCircle className="w-5 h-5 text-white" strokeWidth={3} />
                  ) : (
                    <Check className="w-5 h-5 text-white" strokeWidth={3} />
                  )}
                </div>

                <div className={`pt-1 ${isCurrent ? 'text-[#2A8F6A]' : 'text-[#1E293B]'}`}>
                  <span className={`block text-[14px] font-bold leading-tight mb-1`}>
                    {step.label}
                  </span>
                  {stepDateObj && done && (
                    <div className={`text-[12px] font-medium leading-relaxed ${isCurrent ? 'text-[#2A8F6A]' : 'text-slate-500'}`}>
                      <span className="block">{stepDateObj.dateStr}</span>
                      <span className="block uppercase">{stepDateObj.timeStr}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function OrderDetailContent() {
  const [selectedLang, setSelectedLang] = useState("EN");
  useEffect(() => {
    const saved = localStorage.getItem("selectedLang");
    if (saved && translations[saved]) setSelectedLang(saved);
    const handler = () => {
      const l = localStorage.getItem("selectedLang");
      if (l && translations[l]) setSelectedLang(l);
    };
    window.addEventListener("languageChange", handler);
    return () => window.removeEventListener("languageChange", handler);
  }, []);

  const searchParams = useSearchParams();
  const orderItemId = searchParams.get("id");
  const [orderData, setOrderData] = useState<Data | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingLabel, setIsGeneratingLabel] = useState(false);


  useEffect(() => {
    if (!orderItemId) return;
    setIsLoading(true);
    API.post(API_ROUTES.ORDERDETAILS, { orderid: Number(orderItemId) })
      .then((r) => {
        if (r.status === 200 && r.data?.data) setOrderData(r.data.data);
      })
      .catch((e) => console.error(e))
      .finally(() => setIsLoading(false));
  }, [orderItemId]);

  const orderInfo =
    orderData?.order && orderData?.items && orderData.items.length > 0
      ? {
        id: `${orderData.order.orderid}`,
        ordertype: orderData.order.ordertype,
        orderstatus: orderData.order.orderstatus,
        createdAt: orderData.order.createdAt,
        updatedAt: orderData.order.updatedAt,
        shippingamount: orderData.order.shippingamount,
        address: orderData.order.address,
        items: orderData.items.map((item, idx) => ({
          key: item.orderitemid || idx,
          name: item.product?.productname,
          price: item.price ?? 0,
          totalprice: item.totalprice ?? 0,
          qty: item.quantity ?? 1,
          status: item.itemstatus,
          ordertype: item.ordertype,
          giftpack: item.giftpack,
          giftpackproducts: item.giftpackproducts,
          giftcard: item.giftcard,
          address: item.address,
          gramsperday: item.gramsperday,
          dayspermonth: item.dayspermonth,
          familymembers: item.familymembers,
          totalquantitykg: item.totalquantitykg,
          image: item.product?.productimage?.startsWith("http")
            ? item.product.productimage
            : `${IMAGE_URL || ""}${item.product?.productimage}`,
        })),
        billing: {
          subtotal: orderData.items.reduce(
            (acc, item) => acc + (parseFloat(item.totalprice?.toString() || "0") ?? 0),
            0,
          ),
          total: (orderData.order.totalamount ?? 0) + (Number(orderData.order.shippingamount) || 0),
          coupon_code: orderData.order.coupon_code,
          discount_amount: orderData.order.discount_amount ?? 0,
        },
      }
      : null;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-[var(--site-bg)]">
        <div className="w-12 h-12 border-[2.5px] border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
        <p className="text-stone-400 text-xs font-bold tracking-widest uppercase">
          Loading order…
        </p>
      </div>
    );
  }

  if (!orderInfo) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-[var(--site-bg)]">
        <Package className="w-14 h-14 text-stone-200" strokeWidth={1} />
        <p className="text-stone-500 font-bold text-sm">Order not found.</p>
        <Link
          href="/my-account"
          className="text-[10px] uppercase tracking-widest font-black text-[var(--olive)] hover:underline"
        >
          ← Back to Account
        </Link>
      </div>
    );
  }

  const isMonthly = orderInfo.ordertype === "monthly";

  const handleDownloadInvoice = () => {
    if (!orderInfo) return;

    const doc = new jsPDF();

    // Add App Logo
    const logoImg = new window.Image();
    logoImg.src = "/app-logo.png";

    const generatePdf = (hasLogo = true) => {
      const pageWidth = doc.internal.pageSize.getWidth();

      if (hasLogo) {
        doc.addImage(logoImg, "PNG", 14, 15, 30, 25);
        doc.setFontSize(20);
        doc.setTextColor(85, 107, 47); // Olive color
        doc.text("TRADIZIONS", 50, 25);

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text("Invoice / Order Receipt", 50, 32);
      } else {
        doc.setFontSize(20);
        doc.setTextColor(85, 107, 47);
        doc.text("TRADIZIONS", 14, 25);

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text("Invoice / Order Receipt", 14, 32);
      }

      const startY = hasLogo ? 55 : 45;

      doc.setFontSize(10);
      doc.setTextColor(0);
      doc.text(`Order ID: TRA-QP${orderInfo.id}0`, 14, startY);
      doc.text(`Status: ${(orderInfo.orderstatus?.replace(/_/g, ' ') || "PENDING").toUpperCase()}`, 14, startY + 7);
      doc.text(`Order Type: ${orderInfo.ordertype}`, 14, startY + 14);

      if (orderInfo.address) {
        doc.text("Shipping Address:", 120, startY);
        doc.setFontSize(9);
        const addrText = `${orderInfo.address.fullname || ""}\n${orderInfo.address.addressline || ""} ${orderInfo.address.landmark ? `, ${orderInfo.address.landmark}` : ""}\n${orderInfo.address.city || ""}, ${orderInfo.address.state || ""} - ${orderInfo.address.pincode || ""}\nMobile: ${orderInfo.address.mobilenumber || ""}`;
        const splitAddress = doc.splitTextToSize(addrText, 75);
        doc.text(splitAddress, 120, startY + 7);
      }

      // Prepare Table Data
      const tableColumn = ["Item", "Unit Price", "Qty", "Total"];
      const tableRows: any[] = [];

      orderInfo.items.forEach(item => {
        let itemName = item.name || "Product";
        if (item.giftpack) {
          itemName = `[Bundle] ${item.giftpack.giftpackname}`;
        }

        if (orderInfo.ordertype === "monthly") {
          itemName += `\n(Daily: ${item.gramsperday}g, Days: ${item.dayspermonth}, Members: ${item.familymembers}, Total: ${item.totalquantitykg}kg)`;
        } else {
          if (item.address && item.address.city) {
            itemName += `\nDelivering to: ${item.address.city}, ${item.address.pincode}`;
          }
        }

        if (item.giftcard) {
          itemName += `\n[Gift Card: ${item.giftcard.cardname}]`;
        }

        const rowData = [
          itemName,
          `Rs. ${item.price || (item.totalprice / item.qty) || 0}`,
          item.qty.toString(),
          `Rs. ${item.totalprice}`
        ];
        tableRows.push(rowData);
      });

      autoTable(doc, {
        startY: startY + 30,
        head: [tableColumn],
        body: tableRows,
        theme: 'striped',
        headStyles: { fillColor: [85, 107, 47] },
      });

      const finalY = (doc as any).lastAutoTable.finalY || (startY + 30);

      const rightMarginX = pageWidth - 14;
      doc.setFontSize(11);
      doc.setTextColor(0);
      let currentY = finalY + 10;
      doc.text(`Subtotal: Rs. ${orderInfo.billing.subtotal.toFixed(2)}`, rightMarginX, currentY, { align: "right" });
      currentY += 8;

      if (orderInfo.billing.discount_amount && orderInfo.billing.discount_amount > 0) {
        doc.setTextColor(34, 197, 94); // green-500
        doc.text(`Discount (${orderInfo.billing.coupon_code || ''}): -Rs. ${orderInfo.billing.discount_amount.toFixed(2)}`, rightMarginX, currentY, { align: "right" });
        doc.setTextColor(0); // reset color
        currentY += 8;
      }

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`Total Amount: Rs. ${orderInfo.billing.total.toFixed(2)}`, rightMarginX, currentY, { align: "right" });

      // Footer
      doc.setFontSize(9);
      doc.setTextColor(150);
      doc.text("Thank you for shopping with Tradizions!", pageWidth / 2, 280, { align: "center" });

      doc.save(`Invoice_Tradizions_Order_TRA-QP${orderInfo.id}0.pdf`);
    };

    logoImg.onload = () => generatePdf(true);
    logoImg.onerror = () => generatePdf(false);
  };

  const handleGenerateLabel = async () => {
    if (!orderInfo || !orderInfo.id) return;
    setIsGeneratingLabel(true);
    try {
      const response = await API.post("/order/generate-label", { orderid: Number(orderInfo.id) });
      if (response.data && response.data.label_url) {
        window.open(response.data.label_url, "_blank");
      } else {
        alert(response.data?.response || "Failed to generate label.");
      }
    } catch (error) {
      console.error("Error generating label:", error);
      alert("Failed to generate label.");
    } finally {
      setIsGeneratingLabel(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--site-bg)] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/my-account"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-400 hover:text-[var(--olive)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> My Account
          </Link>
          <StatusPill status={orderInfo.orderstatus} />
        </div>

        {/* Hero Banner */}
        <div className="relative rounded-2xl mb-8 overflow-hidden" style={{ background: 'linear-gradient(135deg, #1b2614 0%, #2a3a1f 50%, var(--olive) 100%)' }}>
          {/* Decorative elements */}
          <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, var(--orange), transparent 70%)', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #fff, transparent 70%)', transform: 'translate(-20%, 30%)' }} />

          <div className="relative z-10 p-8 md:p-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="flex-1">
              {/* Type badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-[11px] font-bold uppercase tracking-[0.2em] text-white/90 mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--orange)] animate-pulse" />
                {isMonthly ? "Monthly Subscription" : "Standard Order"}
              </div>

              {/* Order title */}
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4 leading-tight">
                Order <span className="text-white/40 font-light">/</span> <span className="bg-gradient-to-r from-white to-[#e2e8f0] bg-clip-text text-transparent">TRA-QP{orderInfo.id}0</span>
              </h1>

              {/* Meta row */}
              <div className="flex flex-wrap items-center gap-5 text-[13px] font-medium text-white/70">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center">
                    <CalendarDays className="w-3.5 h-3.5 text-white/70" />
                  </div>
                  {orderInfo.createdAt ? new Date(orderInfo.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Pending'}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center">
                    <Package className="w-3.5 h-3.5 text-white/70" />
                  </div>
                  {orderInfo.items.length} Item{orderInfo.items.length > 1 ? "s" : ""}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center">
                    <CreditCard className="w-3.5 h-3.5 text-[var(--orange)]" />
                  </div>
                  <span className="text-white font-bold text-base">₹{Number(orderInfo.billing.total).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3">
              <button onClick={handleDownloadInvoice} className="flex items-center gap-2 px-5 py-3 bg-white/10 backdrop-blur-sm border border-white/15 text-white text-[12px] font-bold rounded-xl hover:bg-white/20 transition-all">
                <Download className="w-4 h-4" /> Invoice
              </button>
              <button onClick={handleGenerateLabel} disabled={isGeneratingLabel} className="flex items-center gap-2 px-5 py-3 bg-white text-[var(--olive)] text-[12px] font-bold rounded-xl hover:bg-gray-100 transition-all shadow-lg shadow-black/10 disabled:opacity-50">
                <Package className="w-4 h-4" /> {isGeneratingLabel ? "Loading..." : "Label"}
              </button>
              <Link
                href="/contact-us"
                className="flex items-center gap-2 px-5 py-3 bg-[var(--orange)] text-white text-[12px] font-bold rounded-xl hover:brightness-110 transition-all shadow-sm"
              >
                Support
              </Link>
            </div>
          </div>
        </div>

        {/* Global Tracking Timeline */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm mb-8 overflow-hidden transition-shadow hover:shadow-md">
          <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <p className="text-[11px] font-extrabold uppercase tracking-widest flex items-center gap-2 text-gray-900">
              <Package className="w-4 h-4 text-[var(--olive)]" /> Order Status
            </p>
          </div>
          <div className="px-6 pb-6">
            <TrackingTimeline status={orderInfo.orderstatus} date={orderInfo.createdAt} updatedDate={orderInfo.updatedAt} />
          </div>
        </div>

        {/* Main Grid */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left: Items */}
          <div className="flex-1 w-full space-y-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-widest flex items-center gap-2">
                <Package className="w-4 h-4 text-[var(--olive)]" /> Order Items
              </h2>
              <span className="text-xs font-semibold text-gray-500">{orderInfo.items.length} item{orderInfo.items.length > 1 ? "s" : ""}</span>
            </div>

            {orderInfo.items.map((item, itemIdx) => (
              <div
                key={item.key}
                className="bg-white border border-gray-100 rounded-2xl overflow-hidden group hover:shadow-lg transition-all duration-300"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
              >
                <div className="flex flex-col sm:flex-row">
                  {/* Image */}
                  <div className="sm:w-48 p-5 flex items-center justify-center shrink-0 bg-gradient-to-br from-gray-50 to-white">
                    {item.giftpack ? (
                      <div className="relative w-32 h-32">
                        <div className="absolute top-0 left-0 w-24 h-24 rounded-xl overflow-hidden bg-white shadow-sm border border-gray-100 z-10">
                          <img
                            src={item.giftpack.giftpackimage?.startsWith('http') ? item.giftpack.giftpackimage : `${IMAGE_URL || ""}${item.giftpack.giftpackimage}`}
                            alt={item.giftpack.giftpackname}
                            className="w-full h-full object-cover mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                        {item.giftpackproducts && item.giftpackproducts.length > 0 && (
                          <div className="absolute bottom-0 right-0 w-16 h-16 rounded-lg overflow-hidden bg-white shadow-md border-2 border-white z-20">
                            <img
                              src={item.giftpackproducts[0].productimage?.startsWith('http') ? item.giftpackproducts[0].productimage : `${IMAGE_URL || ""}${item.giftpackproducts[0].productimage}`}
                              alt={item.giftpackproducts[0].productname || "Product"}
                              className="w-full h-full object-cover mix-blend-multiply"
                            />
                            {item.giftpackproducts.length > 1 && (
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-[10px] font-bold rounded-lg">
                                +{item.giftpackproducts.length - 1}
                              </div>
                            )}
                          </div>
                        )}
                        {(!item.giftpackproducts || item.giftpackproducts.length === 0) && item.image && (
                          <div className="absolute bottom-0 right-0 w-16 h-16 rounded-lg overflow-hidden bg-white shadow-md border-2 border-white z-20">
                            <img
                              src={item.image}
                              alt={item.name || "Product"}
                              className="w-full h-full object-cover mix-blend-multiply"
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="relative w-32 h-32 rounded-xl overflow-hidden bg-white shadow-sm border border-gray-100">
                        <img
                          src={item.image}
                          alt={item.name || "Product"}
                          className="w-full h-full object-cover mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 p-5 sm:pl-1 sm:pr-6 sm:py-5 flex flex-col justify-between">
                    <div>
                      {/* Item number badge */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                          Item {itemIdx + 1} of {orderInfo.items.length}
                        </span>
                      </div>

                      {item.giftpack ? (
                        <>
                          <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-[var(--olive)] transition-colors">
                            {item.giftpack.giftpackname}
                          </h3>
                          <p className="text-xs text-gray-500 mb-3 leading-relaxed line-clamp-2">
                            {item.giftpack.description}
                          </p>
                          <div className="flex items-baseline gap-3 mb-4">
                            <span className="text-xl font-black text-[var(--olive)]">
                              ₹{item.totalprice.toLocaleString()}
                            </span>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-100">
                              Custom Gift Bundle
                            </span>
                          </div>

                          <div className="bg-gray-50 border border-gray-100 p-3.5 rounded-xl mb-3">
                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-3 border-b border-gray-200 pb-2">
                              Bundle Contents
                            </p>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                                <Package className="w-3.5 h-3.5 text-[var(--olive)]" /> {item.qty} × Base Box
                              </span>
                              <span className="text-xs font-medium text-gray-500">₹{((item.giftpack.giftpackprice ?? 0) * item.qty).toLocaleString()}</span>
                            </div>
                            {item.giftpackproducts && item.giftpackproducts.length > 0 ? (
                              item.giftpackproducts.map((gp: any, idx: number) => {
                                const gpImg = gp.productimage?.startsWith('http') ? gp.productimage : `${IMAGE_URL || ""}${gp.productimage}`;
                                return (
                                  <div key={idx} className="flex justify-between items-center mt-2.5 pl-2">
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-6 h-6 rounded-md bg-white overflow-hidden border border-gray-200 shrink-0 shadow-sm">
                                        <img src={gpImg} alt={gp.productname} className="w-full h-full object-cover mix-blend-multiply" />
                                      </div>
                                      <span className="text-xs font-semibold text-gray-800 truncate pr-4">
                                        {(gp.quantity ?? 1) * item.qty} × {gp.productname}
                                      </span>
                                    </div>
                                    <span className="text-xs font-medium text-gray-500 shrink-0">
                                      ₹{((gp.totalprice || 0) * item.qty).toLocaleString()}
                                    </span>
                                  </div>
                                );
                              })
                            ) : (
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-semibold text-gray-800 truncate pr-4 pl-5">
                                  {item.qty} × {item.name}
                                </span>
                                <span className="text-xs font-medium text-gray-500 shrink-0">
                                  ₹{(((item.totalprice / item.qty) - (item.giftpack.giftpackprice ?? 0)) * item.qty).toLocaleString()}
                                </span>
                              </div>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-[var(--olive)] transition-colors">
                            {item.name}
                          </h3>
                          <div className="flex items-baseline gap-3 mb-4">
                            <span className="text-xl font-black text-[var(--olive)]">
                              ₹{item.totalprice.toLocaleString()}
                            </span>
                            {item.qty > 1 && (
                              <span className="text-xs text-gray-400 font-medium">
                                ₹{item.price} × {item.qty}
                              </span>
                            )}
                          </div>
                        </>
                      )}

                      {/* Monthly stats */}
                      {isMonthly ? (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {[
                            {
                              icon: Flame,
                              label: "Daily Usage",
                              value: `${item.gramsperday}g`,
                              accent: false,
                            },
                            {
                              icon: CalendarDays,
                              label: "Days",
                              value: `${item.dayspermonth}`,
                              accent: false,
                            },
                            {
                              icon: Users,
                              label: "Members",
                              value: `${item.familymembers}`,
                              accent: false,
                            },
                            {
                              icon: Scale,
                              label: "Total Qty",
                              value: `${item.totalquantitykg} kg`,
                              accent: true,
                            },
                          ].map(({ icon: Icon, label, value, accent }) => (
                            <div
                              key={label}
                              className="rounded-xl p-3 border"
                              style={
                                accent
                                  ? {
                                    background: "rgba(85,107,47,0.06)",
                                    borderColor: "rgba(85,107,47,0.15)",
                                  }
                                  : {
                                    background: "#FAFAFA",
                                    borderColor: "#f0f0f0",
                                  }
                              }
                            >
                              <div className="flex items-center gap-1.5 mb-1">
                                <Icon
                                  className="w-3 h-3"
                                  style={{
                                    color: accent
                                      ? "var(--olive)"
                                      : "#9CA3AF",
                                  }}
                                />
                                <span
                                  className="text-[9px] font-bold uppercase tracking-widest"
                                  style={{
                                    color: accent ? "var(--olive)" : "#9CA3AF",
                                  }}
                                >
                                  {label}
                                </span>
                              </div>
                              <span
                                className="text-sm font-bold"
                                style={{
                                  color: accent ? "var(--olive)" : "#1F2937",
                                }}
                              >
                                {value}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-gray-400 leading-relaxed">
                          Premium quality, handcrafted for your home.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Gift card */}
                {item.giftcard && (
                  <div className="mx-5 mb-5 rounded-xl overflow-hidden border border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex flex-col sm:flex-row items-center gap-4 p-4">
                      <div className="w-20 h-14 rounded-lg overflow-hidden shrink-0 border border-gray-200 shadow-sm">
                        <img
                          src={
                            item.giftcard.cardimage?.startsWith("http")
                              ? item.giftcard.cardimage
                              : `${IMAGE_URL || ""}${item.giftcard.cardimage}`
                          }
                          alt={item.giftcard.cardname}
                          className="w-full h-full object-cover mix-blend-multiply"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Gift className="w-3.5 h-3.5 text-[var(--olive)]" />
                          <span className="text-[9px] font-bold uppercase tracking-widest text-gray-500">
                            Gift Card Included
                          </span>
                        </div>
                        <p className="text-gray-900 font-bold text-sm uppercase tracking-wider">
                          {item.giftcard.cardname}
                        </p>
                        {item.giftcard.giftmessage && (
                          <p className="text-xs italic mt-1 text-gray-500">
                            &ldquo;{item.giftcard.giftmessage}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Right Sidebar */}
          <div className="w-full lg:w-[340px] shrink-0 space-y-5 lg:sticky lg:top-24">
            {/* Payment card */}
            <div className="border border-gray-100 rounded-2xl bg-white overflow-hidden" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-widest mb-5 flex items-center gap-2 text-gray-900 border-b border-gray-100 pb-4">
                  <CreditCard className="w-4 h-4 text-gray-400" /> Payment Summary
                </p>
                <div className="space-y-3.5 mb-5">
                  {[
                    {
                      label: "Subtotal",
                      val: `₹${orderInfo.billing.subtotal.toFixed(2).toLocaleString()}`,
                    },
                    { label: "Shipping Charges", val: `₹${orderInfo.shippingamount}` },
                    ...(orderInfo.billing.discount_amount > 0 ? [{ label: `Coupon (${orderInfo.billing.coupon_code || ''})`, val: `-₹${orderInfo.billing.discount_amount.toFixed(2).toLocaleString()}`, color: "text-emerald-600" }] : []),
                  ].map(({ label, val, color }) => (
                    <div
                      key={label}
                      className="flex justify-between items-center"
                    >
                      <span className="text-[13px] text-gray-500 font-medium">
                        {label}
                      </span>
                      <span className={`text-[13px] font-semibold ${color || "text-gray-900"}`}>
                        {val}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-dashed border-gray-200 flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-500">
                    Total Paid
                  </span>
                  <span className="text-2xl font-black text-gray-900">
                    ₹{Number(orderInfo.billing.total).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              {/* Paid bar */}
              <div className="px-6 py-3.5 flex items-center gap-2.5 bg-[#F2FAF6] border-t border-gray-100">
                <CheckCircle2 className="w-4 h-4 text-[#2A8F6A]" />
                <span className="text-[#2A8F6A] text-xs font-bold uppercase tracking-wider">
                  Payment Confirmed
                </span>
              </div>
            </div>

            {/* Order type */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <p className="text-xs font-bold uppercase tracking-widest mb-4 text-gray-900 border-b border-gray-100 pb-4">
                Order Info
              </p>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center">
                  {isMonthly ? (
                    <CalendarDays className="w-4 h-4 text-[var(--olive)]" />
                  ) : (
                    <Package className="w-4 h-4 text-[var(--olive)]" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 capitalize">
                    {orderInfo.ordertype} Order
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {orderInfo.items.length} product{orderInfo.items.length > 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            {orderInfo.address && (
              <div className="bg-white border border-gray-100 rounded-2xl p-6" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <p className="text-xs font-bold uppercase tracking-widest mb-4 text-gray-900 border-b border-gray-100 pb-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" /> Delivery Address
                </p>
                <div>
                  <p className="text-sm font-bold text-gray-900 mb-1.5">
                    {orderInfo.address.fullname}
                  </p>
                  <p className="text-[13px] text-gray-500 leading-relaxed">
                    {orderInfo.address.addressline}
                    {orderInfo.address.landmark ? `, ${orderInfo.address.landmark}` : ""}
                    <br />
                    {orderInfo.address.city}, {orderInfo.address.state} - {orderInfo.address.pincode}
                  </p>
                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 text-[13px] text-gray-600 font-medium">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100">
                      📞
                    </span>
                    {orderInfo.address.mobilenumber}
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              <button onClick={handleDownloadInvoice} className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 rounded-xl text-gray-800 text-xs font-bold uppercase tracking-wider hover:bg-gray-50 hover:border-gray-300 transition-colors">
                <Download className="w-4 h-4" /> Download Invoice
              </button>
              <button onClick={handleGenerateLabel} disabled={isGeneratingLabel} className="w-full flex items-center justify-center gap-2 py-3 bg-[var(--olive)] text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#4a5e29] transition-colors disabled:opacity-50 shadow-sm">
                <Package className="w-4 h-4" /> {isGeneratingLabel ? "Generating..." : "Download Label"}
              </button>
              <Link
                href="/contact-us"
                className="w-full flex items-center justify-center gap-2 py-3 bg-gray-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-gray-800 transition-colors"
              >
                Need Help?
              </Link>
            </div>
          </div>
        </div>
      </div>

    </main>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-[var(--site-bg)]">
          <div className="w-12 h-12 border-[2.5px] border-[var(--olive)] border-t-transparent rounded-full animate-spin" />
          <p className="text-stone-400 text-xs font-bold tracking-widest uppercase">
            Loading…
          </p>
        </div>
      }
    >
      <OrderDetailContent />
    </Suspense>
  );
}
