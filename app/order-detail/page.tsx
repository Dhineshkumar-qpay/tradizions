"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Truck,
  MapPin,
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
  ChevronsRight,
  MessageSquare,
  FileText,
  Loader2,
  Phone,
  Mail,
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

  const label = status ? status.replace(/_/g, " ") : "Pending";

  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold capitalize text-gray-800">
      {isCancelled ? (
        <XCircle className="w-4 h-4 text-red-500" />
      ) : isDelivered ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
      ) : isShipped ? (
        <Truck className="w-4 h-4 text-[var(--orange)]" />
      ) : (
        <Loader2 className="w-4 h-4 text-[var(--olive-dark)] animate-spin" />
      )}
      <span>{label}</span>
    </span>
  );
}

function TrackingTimeline({ status, date, updatedDate }: { status?: string; date?: string; updatedDate?: string }) {
  const cur = status?.toLowerCase() || "pending";
  const isCancelled = cur === "cancelled";

  const stepsToShow = isCancelled
    ? ORDER_STEPS.filter((s) => s.key !== "delivered")
    : ORDER_STEPS.filter((s) => s.key !== "cancelled");

  const curIdx = stepsToShow.findIndex((s) => s.key === cur);

  const getStepDateStr = (stepIdx: number) => {
    if (!date) return null;
    let d: Date | null = null;
    if (stepIdx === 0) d = new Date(date);
    else if (stepIdx === curIdx && updatedDate && stepIdx !== 0) d = new Date(updatedDate);
    if (!d) return null;
    return {
      dateStr: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      timeStr: d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }),
    };
  };

  return (
    <div className="pt-2 pb-1">
      {/* Desktop Connected Timeline */}
      <div className="hidden md:block relative">
        <div className="absolute left-4 right-4 top-[15px] h-[2px] bg-gray-200 z-0">
          <div
            className="h-full transition-all duration-700 ease-out"
            style={{
              width: curIdx >= 0 ? `${(curIdx / (stepsToShow.length - 1)) * 100}%` : "0%",
              background: isCancelled ? "#ef4444" : "var(--olive)",
            }}
          />
        </div>

        <div className="relative z-10 grid gap-2" style={{ gridTemplateColumns: `repeat(${stepsToShow.length}, minmax(0, 1fr))` }}>
          {stepsToShow.map((step, idx) => {
            const StepIcon = step.icon;
            const done = curIdx >= 0 ? idx <= curIdx : false;
            const isCurrent = idx === curIdx;
            const isCancelStep = step.key === "cancelled";
            const stepDateObj = getStepDateStr(idx);

            return (
              <div
                key={step.key}
                className={`relative flex flex-col items-start pr-2 rounded-lg transition-colors ${isCurrent ? "bg-[#F4F8F6] -m-2 p-2 border border-[var(--olive)]/15" : ""
                  }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center mb-2.5 border-2 transition-colors ${isCurrent
                    ? isCancelStep
                      ? "bg-red-500 border-red-200 text-white"
                      : "bg-[var(--olive-dark)] border-[var(--olive)]/30 text-white shadow-sm"
                    : done
                      ? "bg-[var(--olive)] border-[var(--olive)] text-white"
                      : "bg-white border-gray-200 text-gray-300"
                    }`}
                >
                  {isCancelStep && done ? (
                    <XCircle className="w-4 h-4" />
                  ) : isCurrent ? (
                    <StepIcon className="w-4 h-4" />
                  ) : done ? (
                    <Check className="w-4 h-4" strokeWidth={2.75} />
                  ) : (
                    <StepIcon className="w-3.5 h-3.5" />
                  )}
                </div>

                <span
                  className={`block text-[11px] font-bold leading-tight mb-1 ${isCurrent
                    ? isCancelStep
                      ? "text-red-600"
                      : "text-[var(--olive-dark)]"
                    : done
                      ? "text-gray-800"
                      : "text-gray-400"
                    }`}
                >
                  {step.label}
                </span>

                {stepDateObj && done && (
                  <div className="text-[10px] leading-snug text-gray-500">
                    <span className="block font-medium">{stepDateObj.dateStr}</span>
                    <span className="block uppercase text-gray-400">{stepDateObj.timeStr}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Vertical Connected Timeline */}
      <div className="md:hidden relative pl-3">
        <div className="absolute left-[27px] top-4 bottom-4 w-[2px] bg-gray-200 z-0">
          <div
            className="w-full transition-all duration-700 ease-out"
            style={{
              height: curIdx >= 0 ? `${(curIdx / (stepsToShow.length - 1)) * 100}%` : "0%",
              background: isCancelled ? "#ef4444" : "var(--olive)",
            }}
          />
        </div>

        <div className="space-y-4 relative z-10">
          {stepsToShow.map((step, idx) => {
            const StepIcon = step.icon;
            const done = curIdx >= 0 ? idx <= curIdx : false;
            const isCurrent = idx === curIdx;
            const isCancelStep = step.key === "cancelled";
            const stepDateObj = getStepDateStr(idx);

            return (
              <div
                key={step.key}
                className={`flex items-start gap-3.5 rounded-lg transition-colors ${isCurrent ? "bg-[#F4F8F6] -mx-2 px-2 py-2 border border-[var(--olive)]/15" : "py-0.5"
                  }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 ${isCurrent
                    ? isCancelStep
                      ? "bg-red-500 border-red-200 text-white"
                      : "bg-[var(--olive-dark)] border-[var(--olive)]/30 text-white"
                    : done
                      ? "bg-[var(--olive)] border-[var(--olive)] text-white"
                      : "bg-white border-gray-200 text-gray-300"
                    }`}
                >
                  {isCancelStep && done ? (
                    <XCircle className="w-3.5 h-3.5" />
                  ) : isCurrent ? (
                    <StepIcon className="w-3.5 h-3.5" />
                  ) : done ? (
                    <Check className="w-3.5 h-3.5" strokeWidth={2.75} />
                  ) : (
                    <StepIcon className="w-3 h-3" />
                  )}
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold ${isCurrent
                        ? isCancelStep
                          ? "text-red-600"
                          : "text-[var(--olive-dark)]"
                        : done
                          ? "text-gray-800"
                          : "text-gray-400"
                        }`}
                    >
                      {step.label}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--orange)]">
                        Active
                      </span>
                    )}
                  </div>
                  {stepDateObj && done && (
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {stepDateObj.dateStr} &bull; <span className="uppercase">{stepDateObj.timeStr}</span>
                    </p>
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

  const rawOrderAddress: any =
    orderData?.order?.address ||
    (orderData?.order as any)?.shippingAddress ||
    orderData?.items?.find(
      (i: any) =>
        i?.address &&
        (i.address.addressline ||
          i.address.addressLine ||
          i.address.city ||
          i.address.fullname ||
          i.address.pincode),
    )?.address ||
    null;

  const resolvedAddress = rawOrderAddress
    ? {
      title: String(rawOrderAddress.title || ""),
      fullname: String(rawOrderAddress.fullname || rawOrderAddress.name || ""),
      addressline: String(
        rawOrderAddress.addressline ||
        rawOrderAddress.addressLine ||
        rawOrderAddress.street ||
        "",
      ),
      landmark: String(rawOrderAddress.landmark || ""),
      city: String(rawOrderAddress.city || ""),
      district: String(rawOrderAddress.district || ""),
      state: String(rawOrderAddress.state || ""),
      pincode: String(rawOrderAddress.pincode || rawOrderAddress.pinCode || ""),
      mobilenumber: String(
        rawOrderAddress.mobilenumber ||
        rawOrderAddress.mobileNumber ||
        rawOrderAddress.phone ||
        "",
      ),
      email: String(rawOrderAddress.email || ""),
    }
    : null;

  const orderInfo =
    orderData?.order && orderData?.items && orderData.items.length > 0
      ? {
        id: `${orderData.order.orderid}`,
        ordertype: orderData.order.ordertype,
        orderstatus: orderData.order.orderstatus,
        createdAt: orderData.order.createdAt,
        updatedAt: orderData.order.updatedAt,
        shippingamount: orderData.order.shippingamount,
        address: resolvedAddress,
        formattedAddress: orderData.order.formattedAddress || "",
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
        doc.addImage(logoImg, "PNG", 14, 14, 38, 25);
        doc.setFontSize(8.5);
        doc.setTextColor(32, 78, 74);
        doc.text("Rooted in Tradition. Curated for Today", 14, 42);

        doc.setFontSize(20);
        doc.setTextColor(85, 107, 47); // Olive color
        doc.text("TRADIZIONS", 58, 24);

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text("Invoice / Order Receipt", 58, 31);
      } else {
        doc.setFontSize(20);
        doc.setTextColor(85, 107, 47);
        doc.text("TRADIZIONS", 14, 24);

        doc.setFontSize(8.5);
        doc.setTextColor(32, 78, 74);
        doc.text("Rooted in Tradition. Curated for Today", 14, 30);

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text("Invoice / Order Receipt", 14, 37);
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

  const formattedOrderDate = orderInfo.createdAt
    ? new Date(orderInfo.createdAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    : "Pending";

  const giftMessageNote = orderInfo.items.find((i) => i.giftcard?.giftmessage)?.giftcard?.giftmessage;

  const customerInitials = (orderInfo.address?.fullname || "TR")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");

  const paymentStatusLabel = orderData?.order?.paymentstatus
    ? orderData.order.paymentstatus.replace(/_/g, " ")
    : "Paid";

  return (
    <main className="min-h-screen bg-white text-gray-900 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── LEFT MAIN COLUMN (8 cols) ── */}
          <div className="lg:col-span-8 space-y-6">
            {/* Top Stepper Card */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.03)] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href="/my-account"
                    className="inline-flex items-center gap-1.5 font-medium text-gray-500 hover:text-[var(--olive-dark)] transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Return to</span>
                    <span className="font-semibold text-gray-900">My Account</span>
                  </Link>
                  <span className="text-gray-300">|</span>
                  <span className="font-semibold text-[var(--olive)]">
                    TRA-QP{orderInfo.id}0
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  Ordered on{" "}
                  <span className="font-semibold text-gray-800">{formattedOrderDate}</span>
                </div>
              </div>

              <div className="px-5 py-5">
                <TrackingTimeline
                  status={orderInfo.orderstatus}
                  date={orderInfo.createdAt}
                  updatedDate={orderInfo.updatedAt}
                />
              </div>
            </div>

            {/* Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
              <div className="flex items-center gap-5">
                <button
                  onClick={handleDownloadInvoice}
                  className="text-xs font-semibold text-gray-800 underline underline-offset-4 hover:text-[var(--olive)] transition-colors cursor-pointer"
                >
                  Download Invoice
                </button>
                <Link
                  href="/contact-us"
                  className="text-xs font-semibold text-gray-500 underline underline-offset-4 hover:text-gray-900 transition-colors"
                >
                  Need Help?
                </Link>
              </div>

              <button
                onClick={handleGenerateLabel}
                disabled={isGeneratingLabel}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--orange)] hover:bg-[var(--orange-dark)] text-white text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <span>{isGeneratingLabel ? "Generating Label..." : "Download Shipping Label"}</span>
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>

            {/* Products Section */}
            <section className="pt-2">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-bold text-gray-900">Products</h2>
                <StatusPill status={orderInfo.orderstatus} />
              </div>

              <div className="space-y-5">
                {orderInfo.items.map((item) => (
                  <div
                    key={item.key}
                    className="border-b border-gray-100 pb-5 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-start gap-4">
                      {/* Square Product Image */}
                      <div className="w-20 h-20 rounded-lg bg-stone-50 border border-gray-200 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                        {item.giftpack ? (
                          <img
                            src={
                              item.giftpack.giftpackimage?.startsWith("http")
                                ? item.giftpack.giftpackimage
                                : `${IMAGE_URL || ""}${item.giftpack.giftpackimage}`
                            }
                            alt={item.giftpack.giftpackname}
                            className="w-full h-full object-contain mix-blend-multiply"
                          />
                        ) : (
                          <img
                            src={item.image}
                            alt={item.name || "Product"}
                            className="w-full h-full object-contain mix-blend-multiply"
                          />
                        )}
                      </div>

                      {/* Details & Right Price */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-gray-900 leading-snug">
                              {item.giftpack ? item.giftpack.giftpackname : item.name}
                            </h3>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {item.giftpack ? "Custom Gift Bundle" : `Type: ${item.ordertype || orderInfo.ordertype}`}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              {item.qty > 1
                                ? `₹${Number(item.price).toLocaleString("en-IN")} × Quantity ${item.qty}`
                                : `Quantity ${item.qty}`}
                            </p>
                          </div>

                          <p className="text-sm font-bold text-gray-900 shrink-0 tabular-nums">
                            ₹{Number(item.totalprice).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                        </div>

                        {/* Bundle Contents */}
                        {item.giftpack && (
                          <div className="mt-3 rounded-lg bg-[#FAF8F5] border border-stone-200/80 p-3 space-y-2">
                            <div className="flex items-center justify-between text-xs text-gray-700 font-medium">
                              <span>{item.qty} × Base Vessel</span>
                              <span>₹{((item.giftpack.giftpackprice ?? 0) * item.qty).toLocaleString("en-IN")}</span>
                            </div>
                            {item.giftpackproducts && item.giftpackproducts.length > 0 && (
                              item.giftpackproducts.map((gp: any, idx: number) => (
                                <div key={idx} className="flex items-center justify-between text-xs text-gray-600">
                                  <span className="truncate pr-3">
                                    {(gp.quantity ?? 1) * item.qty} × {gp.productname}
                                  </span>
                                  <span className="shrink-0">₹{((gp.totalprice || 0) * item.qty).toLocaleString("en-IN")}</span>
                                </div>
                              ))
                            )}
                          </div>
                        )}

                        {/* Monthly Plan Breakdown */}
                        {isMonthly && (
                          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {[
                              { icon: Flame, label: "Daily", value: `${item.gramsperday}g` },
                              { icon: CalendarDays, label: "Days", value: `${item.dayspermonth}` },
                              { icon: Users, label: "Members", value: `${item.familymembers}` },
                              { icon: Scale, label: "Total Qty", value: `${item.totalquantitykg} kg` },
                            ].map(({ icon: Icon, label, value }) => (
                              <div key={label} className="px-2.5 py-2 rounded-lg bg-[#FAF8F5] border border-stone-200/80">
                                <div className="flex items-center gap-1 text-[10px] text-gray-400 uppercase font-semibold">
                                  <Icon className="w-3 h-3 text-[var(--olive)]" />
                                  {label}
                                </div>
                                <div className="text-xs font-bold text-gray-800 mt-0.5">{value}</div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Gift Card Attached */}
                        {item.giftcard && (
                          <div className="mt-3 flex items-center gap-3 rounded-lg border border-stone-200 bg-[#FAF8F5] p-2.5">
                            <Gift className="w-4 h-4 text-[var(--orange)] shrink-0" />
                            <div className="text-xs min-w-0">
                              <span className="font-semibold text-gray-800">{item.giftcard.cardname}</span>
                              {item.giftcard.giftmessage && (
                                <span className="text-gray-500 italic ml-2">
                                  &ldquo;{item.giftcard.giftmessage}&rdquo;
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-b border-gray-200 pb-4">
                <span className="text-xs font-semibold text-gray-700 underline underline-offset-4">
                  {orderInfo.items.length} {orderInfo.items.length === 1 ? "Item" : "Items"} in this order
                </span>
              </div>
            </section>

            {/* Payment Details Section */}
            <section className="pt-1">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-bold text-gray-900">Payment Details</h2>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 capitalize">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-600/15" />
                  {paymentStatusLabel}
                </span>
              </div>

              <div className="space-y-3.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-gray-400 font-medium">Order Type</span>
                  <span className="inline-flex items-center gap-2 font-semibold text-gray-900 capitalize">
                    <span className="px-1.5 py-0.5 rounded border border-gray-200 text-[10px] font-bold uppercase text-[var(--olive)] bg-[var(--olive)]/5">
                      {orderInfo.ordertype}
                    </span>
                    TRA-QP{orderInfo.id}0
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-gray-400 font-medium">Subtotal</span>
                  <span className="font-semibold text-gray-900 tabular-nums">
                    <span className="font-normal text-gray-500 mr-2">
                      {orderInfo.items.length} {orderInfo.items.length === 1 ? "item" : "items"} &bull;
                    </span>
                    ₹{orderInfo.billing.subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <span className="text-gray-400 font-medium">Shipping Type</span>
                  <span className="font-semibold text-gray-900 text-right">
                    {Number(orderInfo.shippingamount) > 0
                      ? `Standard Shipping (₹${Number(orderInfo.shippingamount).toFixed(2)}) at checkout`
                      : "Free shipping (₹0.00) at checkout"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-gray-400 font-medium">Shipping Fee</span>
                  <span className="font-semibold text-gray-900 tabular-nums">
                    ₹{Number(orderInfo.shippingamount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                {orderInfo.billing.discount_amount > 0 && (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-400 font-medium">
                      Discount {orderInfo.billing.coupon_code ? `(${orderInfo.billing.coupon_code})` : ""}
                    </span>
                    <span className="font-semibold text-emerald-600 tabular-nums">
                      -₹{Number(orderInfo.billing.discount_amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-4">
                  <span className="text-gray-900 font-bold">Total Paid</span>
                  <span className="text-base font-extrabold text-gray-900 tabular-nums">
                    ₹{Number(orderInfo.billing.total).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* ── RIGHT SIDEBAR (4 cols) ── */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Warm Cream Order Note Card */}
            <div className="rounded-xl bg-[#FAF8F5] border border-stone-200/80 p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-gray-900">Order Note</h3>
                <FileText className="w-4 h-4 text-gray-400" />
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                {giftMessageNote
                  ? giftMessageNote
                  : isMonthly
                    ? "Monthly nutrition subscription order packed fresh to your scheduled requirement."
                    : "Carefully packed for natural freshness and safe doorstep delivery from Tradizions."}
              </p>
            </div>

            {/* Unified Right Detail Card with Bold Top Border */}
            <div className="rounded-xl border border-gray-200 border-t-[3px] border-t-[var(--olive-dark)] bg-white divide-y divide-gray-200 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
              {/* Customer Section */}
              <div className="p-5">
                <h3 className="text-sm font-bold text-gray-900 mb-4">Customer</h3>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[var(--olive)]/15 text-[var(--olive-dark)] font-bold text-xs flex items-center justify-center shrink-0 border border-[var(--olive)]/20">
                      {customerInitials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {orderInfo.address?.fullname || "Tradizions Customer"}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Total: {orderInfo.items.length} item{orderInfo.items.length > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/contact-us"
                    title="Contact Support"
                    className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:text-[var(--olive)] hover:border-[var(--olive)] transition-colors shrink-0"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Shipping Address */}
              {(() => {
                const addr = orderInfo.address;
                const districtPart =
                  addr?.district &&
                    addr.district.toLowerCase() !== addr.city?.toLowerCase()
                    ? addr.district
                    : "";
                const regionText = [addr?.city, districtPart, addr?.state]
                  .filter(Boolean)
                  .join(", ");
                const locationLine = [regionText, addr?.pincode]
                  .filter(Boolean)
                  .join(regionText && addr?.pincode ? " - " : "");
                const hasStructuredBody = Boolean(
                  addr?.addressline || addr?.landmark || locationLine,
                );
                const formattedText = orderInfo.formattedAddress?.trim();

                if (!addr?.fullname && !hasStructuredBody && !formattedText) {
                  return null;
                }

                return (
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-gray-900">Shipping Address</h3>
                      <MapPin className="w-4 h-4 text-[var(--orange)]" />
                    </div>

                    <div className="rounded-lg bg-[#FAF8F5] border border-stone-200/80 p-3.5 space-y-1.5">
                      {(addr?.fullname || addr?.title) && (
                        <div className="flex items-center justify-between gap-2">
                          {addr?.fullname && (
                            <p className="text-xs font-bold text-gray-900">
                              {addr.fullname}
                            </p>
                          )}
                          {addr?.title && (
                            <span className="px-2 py-0.5 rounded bg-[var(--olive)]/10 text-[var(--olive-dark)] text-[10px] font-bold uppercase tracking-wider shrink-0">
                              {addr.title}
                            </span>
                          )}
                        </div>
                      )}

                      {hasStructuredBody ? (
                        <div className="text-xs text-gray-600 leading-relaxed space-y-0.5">
                          {addr?.addressline && <p>{addr.addressline}</p>}
                          {addr?.landmark && (
                            <p className="text-gray-500">Landmark: {addr.landmark}</p>
                          )}
                          {locationLine && <p>{locationLine}</p>}
                        </div>
                      ) : formattedText ? (
                        <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                          {formattedText}
                        </p>
                      ) : null}
                    </div>
                  </div>
                );
              })()}

              {/* Contact Information Pills */}
              {orderInfo.address &&
                (orderInfo.address.email || orderInfo.address.mobilenumber) && (
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-gray-900">Contact Information</h3>
                      <Phone className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="flex flex-col items-start gap-2">
                      {orderInfo.address.email && (
                        <a
                          href={`mailto:${orderInfo.address.email}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-sky-50 border border-sky-200 text-sky-700 text-xs font-medium hover:bg-sky-100 transition-colors break-all"
                        >
                          <Mail className="w-3 h-3 shrink-0" />
                          {orderInfo.address.email}
                        </a>
                      )}
                      {orderInfo.address.mobilenumber && (
                        <a
                          href={`tel:${orderInfo.address.mobilenumber}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-sky-50 border border-sky-200 text-sky-700 text-xs font-medium hover:bg-sky-100 transition-colors"
                        >
                          <Phone className="w-3 h-3 shrink-0" />
                          {orderInfo.address.mobilenumber}
                        </a>
                      )}
                    </div>
                  </div>
                )}

              {/* Tags / Actions */}
              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-gray-900">Tags</h3>
                  <Download className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-stone-100 text-stone-700 text-[11px] font-semibold capitalize">
                    {orderInfo.ordertype} Order
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-semibold capitalize">
                    {paymentStatusLabel}
                  </span>
                  <button
                    onClick={handleDownloadInvoice}
                    className="px-2.5 py-1 rounded-md bg-[var(--olive)]/10 text-[var(--olive-dark)] text-[11px] font-semibold hover:bg-[var(--olive)] hover:text-white transition-colors cursor-pointer"
                  >
                    Invoice PDF
                  </button>
                </div>
              </div>
            </div>
          </aside>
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
