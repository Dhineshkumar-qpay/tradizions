"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Briefcase,
  Award,
  Truck,
  CheckCircle2,
  ArrowRight,
  Building2,
  Users,
  ShoppingCart,
  Mail,
  Phone,
} from "lucide-react";
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";
import { API } from "@/service/api_service";
import { API_ROUTES, IMAGE_URL } from "@/routes/api_routes";
import { CorporateProductModel } from "@/models/corporate_product_model";
import { useRouter } from "next/navigation";

const translations: Record<string, any> = {
  EN: en,
  TA: ta,
  HI: hi,
};

/* ── Intersection Observer Hook ── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible };
}

export default function CorporateOrdersPageClient() {
  const [loaded, setLoaded] = useState(false);
  const [selectedLang, setSelectedLang] = useState("EN");
  const [companyName, setCompanyName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [quantity, setQuantity] = useState("10 - 50");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState<number | null>(null);
  const router = useRouter();
  const [corporateProducts, setCorporateProducts] = useState<
    CorporateProductModel[]
  >([]);

  useEffect(() => {
    const fetchCorporateProducts = async () => {
      try {
        const response = await API.post(API_ROUTES.GETCORPORATEPRODUCTS);
        if (response.status === 200) {
          setCorporateProducts(response.data?.data || []);
        }
      } catch (err) {
        console.error("Error fetching corporate products:", err);
      }
    };
    fetchCorporateProducts();

    setLoaded(true);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await API.post(API_ROUTES.ADDCORPORATECONTACTUS, {
        name: name || companyName,
        email,
        phone,
        quantity,
        description,
      });
      if (response.status === 200) {
        setIsSubmitted(true);
        setCompanyName("");
        setName("");
        setEmail("");
        setPhone("");
        setQuantity("10 - 50");
        setDescription("");
      } else {
        alert("Failed to submit inquiry. Please try again.");
      }
    } catch (err: any) {
      console.error("Error submitting corporate inquiry:", err);
      alert(
        err?.response?.data?.message ||
        "An error occurred while submitting your inquiry.",
      );
    } finally {
      setIsSubmitting(false);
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

  const handleBuyNow = (item: CorporateProductModel, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    handleActionWithLogin(async () => {
      setIsAddingToCart(item.productid);
      try {
        const response = await API.post(API_ROUTES.ADDTOCART, {
          bid: item.bid || 2,
          productid: null,
          giftid: item.productid,
          quantity: 1,
          itemtype: "gift",
          isbuynow: true,
        });
        if (response.status === 200) {
          window.dispatchEvent(new Event("cartUpdated"));
          router.push("/checkout");
        } else {
          alert("Failed to proceed to checkout.");
        }
      } catch (err: any) {
        console.error("Error adding to cart:", err);
        alert(
          err?.response?.data?.message ||
          "An error occurred while proceeding to checkout.",
        );
      } finally {
        setIsAddingToCart(null);
      }
    });
  };

  const heroRef = useInView();
  const benefitsRef = useInView();
  const productsRef = useInView();
  const formRef = useInView();

  return (
    <main className="min-h-screen bg-white overflow-x-hidden">
      {/* ── HERO SECTION (Split Editorial Style) ── */}
      <section ref={heroRef.ref} className="bg-white pt-10 md:pt-14 pb-8">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-8 md:mb-10">
          <h1
            className={`max-w-2xl text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917] transition-all duration-700 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
          >
            {t.corporate_orders.elevate || "Elevate Your"}{" "}
            {t.corporate_orders.relationships || "Business Relationships"}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 w-full">
          {/* Left Full-Bleed Image */}
          <div className="relative min-h-[300px] sm:min-h-[380px] lg:min-h-[440px] w-full overflow-hidden bg-stone-100">
            <img
              src="https://kraftedmillets.com/cdn/shop/files/2_accd1402-ddea-45b9-b642-b499a11eff1b.png?v=1791701345&width=1445"
              alt="Corporate Gifting"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
            />
          </div>

          {/* Right Warm Cream-Peach Content Panel */}
          <div className="flex flex-col justify-center items-start bg-[#FCE0B5] px-8 py-12 text-left sm:px-14 sm:py-16 lg:px-16">
            <h2 className="max-w-md text-2xl sm:text-3xl lg:text-[34px] font-bold leading-[1.2] tracking-tight text-[#111827]">
              {t.corporate_orders.prof_title || "Corporate gifting with"}{" "}
              {t.corporate_orders.prof_subtitle || "our premium hampers"}
            </h2>

            <p className="mt-4 max-w-md text-sm sm:text-[15px] leading-relaxed text-[#374151]">
              {t.corporate_orders.hero_desc ||
                "Make a lasting impression with premium organic and traditional gifting solutions tailored for your corporate needs."}
            </p>

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("corporate-form")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="mt-7 inline-flex items-center gap-2 rounded-md bg-[var(--olive-dark)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[var(--olive)] cursor-pointer"
            >
              <span>{t.corporate_orders.get_quote || "Get Custom Quote"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ── BENEFITS SECTION (Modern Cards) ── */}
      <section ref={benefitsRef.ref} className="py-24 bg-white relative z-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: "https://cdn-icons-png.flaticon.com/128/3908/3908418.png",
                title: t.corporate_orders.benefit1_title || "Custom Branding",
                desc:
                  t.corporate_orders.benefit1_desc ||
                  "Personalize packaging with your company logo and custom messaging.",
                color: "var(--olive)",
                bg: "bg-emerald-50",
              },
              {
                icon: "https://cdn-icons-png.flaticon.com/128/166/166258.png",
                title: t.corporate_orders.benefit3_title || "Bulk Discounts",
                desc:
                  t.corporate_orders.benefit3_desc ||
                  "Enjoy exclusive pricing tiers tailored for large corporate orders.",
                color: "var(--orange)",
                bg: "bg-amber-50",
              },
              {
                icon: "https://cdn-icons-png.flaticon.com/128/726/726455.png",
                title: t.corporate_orders.benefit2_title || "Global Delivery",
                desc:
                  t.corporate_orders.benefit2_desc ||
                  "Seamless multi-address shipping directly to your clients or employees.",
                color: "var(--olive)",
                bg: "bg-emerald-50",
              },
            ].map((benefit, i) => (
              <div
                key={i}
                className={`bg-gray-50/50 p-8 rounded-[2rem] border border-gray-100 hover:border-gray-200 hover:bg-white hover:shadow-xl transition-all duration-500 group ${benefitsRef.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}
                style={{ transitionDelay: `${i * 150}ms` }}
              >
                <div
                  className={`w-16 h-16 rounded-2xl ${benefit.bg} flex items-center justify-center shadow-inner mb-6 group-hover:scale-110 transition-transform duration-500`}
                  style={{ color: benefit.color }}
                >
                  <img src={benefit.icon} alt="icons" height={35} width={35} />
                </div>
                <h3 className="text-xl font-extrabold text-gray-900 mb-3 tracking-tight">
                  {benefit.title}
                </h3>
                <p className="text-gray-500 text-sm font-medium leading-relaxed">
                  {benefit.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4-IMAGE CORPORATE SHOWCASE (Single Card Per Row Split View) ── */}
      <section className="py-16 md:py-20 bg-white relative z-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-bold leading-tight tracking-tight text-[#111827]">
              {t.corporate_orders.solutions || "Curated Corporate Gift Collections"}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:gap-8">
            {[
              {
                image: "https://m.media-amazon.com/images/I/A1VpOe56yCL.jpg",
                title: "Premium Gift Set",
                desc: "Delight clients and partners with curated festive gift hampers crafted for executive appreciation.",
              },
              {
                image:
                  "https://www.omayfoods.com/cdn/shop/files/Nuts_Delights_1_1024x.png?v=1707999347",
                title: "Nut Delights",
                desc: "Wholesome roasted nuts and artisanal dry fruits packaged for modern corporate wellness.",
              },
              {
                image:
                  "https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcQPr92M7tc_wU803465wGPaftI9HsjKuriT3MdTYEDzWYF84zvY",
                title: "Corporate Hamper",
                desc: "Custom-branded luxury boxes designed for employee milestones, onboarding, and annual events.",
              },
              {
                image:
                  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_pKrj2QQfoqJJJZQpUnoeI6zbcbp-xYRWjUJXpfYJCyenQtB2",
                title: "Elegant Gifting",
                desc: "Thoughtful traditional assortments combining heritage millets, dry fruits, and refined presentation.",
              },
            ].map((card, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 lg:grid-cols-2 overflow-hidden border border-stone-200/80 shadow-xs"
              >
                <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[340px] overflow-hidden bg-stone-100">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-center bg-[#FCE0B5] px-8 py-10 sm:px-12 sm:py-14 lg:px-16 text-left">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--olive-dark)] mb-2">
                    0{idx + 1}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold leading-snug text-[#111827]">
                    {card.title}
                  </h3>
                  <p className="mt-3 max-w-md text-sm sm:text-[15px] leading-relaxed text-[#374151]">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── THE TRADIZIONS ADVANTAGE (Clean Editorial Corporate Redesign) ── */}
      <section className="py-16 md:py-24 bg-[#FAF8F5] border-y border-stone-200/80">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Framed Showcase Card (Unobstructed Image + Clean Footer Bar) */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-[0_16px_44px_rgba(18,48,45,0.08)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                  <img
                    src="https://www.woofern.com/public/uploads/all/s9VpZvP9WBN8si4LLTMPu4LOst819jfpfYVySYrB.jpg"
                    alt="Tradizions Corporate Gifting"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-stone-100 bg-white px-6 py-5">
                  <div className="space-y-1">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--orange)]">
                      Enterprise Gifting Partner
                    </span>
                    <p className="text-sm font-semibold text-[#111827] leading-snug">
                      Crafted for executive impressions &amp; employee milestones.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById("corporate-form")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--olive-dark)] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[var(--orange)] cursor-pointer"
                  >
                    <span>{t.corporate_orders.get_quote || "Request Quote"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Header + 4 Advantage Cards */}
            <div className="lg:col-span-6 space-y-7">
              <div>
                <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--olive)] mb-3">
                  <span className="h-[2px] w-6 bg-[var(--orange)]" />
                  <span>The Tradizions Advantage</span>
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
                  {t.corporate_orders.prof_title || "Corporate Gifting,"}{" "}
                  <span className="text-[var(--olive)]">
                    {t.corporate_orders.prof_subtitle || "Done Professionally."}
                  </span>
                </h2>

                <p className="mt-3.5 text-sm sm:text-[15px] leading-relaxed text-[#4B5563] max-w-xl">
                  {t.corporate_orders.prof_desc ||
                    "We go beyond just sending a gift. We deliver a meticulously crafted experience that reflects your company's values and commitment to wellness."}
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    index: "01",
                    icon: Users,
                    title:
                      t.corporate_orders.prof_feature1_title ||
                      "Dedicated Manager",
                    desc:
                      t.corporate_orders.prof_feature1_desc ||
                      "Single point of contact for end-to-end execution.",
                  },
                  {
                    index: "02",
                    icon: Award,
                    title:
                      t.corporate_orders.prof_feature2_title ||
                      "Bespoke Curation",
                    desc:
                      t.corporate_orders.prof_feature2_desc ||
                      "Tailored hampers designed to fit precise budgets.",
                  },
                  {
                    index: "03",
                    icon: Truck,
                    title:
                      t.corporate_orders.prof_feature3_title ||
                      "White-Glove Delivery",
                    desc:
                      t.corporate_orders.prof_feature3_desc ||
                      "Secure, reliable, trackable multi-point dispatch.",
                  },
                  {
                    index: "04",
                    icon: CheckCircle2,
                    title:
                      t.corporate_orders.prof_feature4_title || "Tax Compliant",
                    desc:
                      t.corporate_orders.prof_feature4_desc ||
                      "GST-ready billing for hassle-free accounting.",
                  },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="group flex items-start gap-4 rounded-xl border border-stone-200/90 bg-white px-5 py-4 transition-all duration-200 hover:border-[var(--olive)] hover:shadow-md"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--olive)]/10 text-[var(--olive-dark)] transition-colors duration-200 group-hover:bg-[var(--olive-dark)] group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm sm:text-[15px] font-bold text-[#111827] group-hover:text-[var(--olive-dark)] transition-colors">
                            {item.title}
                          </h3>
                          <span className="text-[11px] font-bold tracking-[0.18em] text-[var(--orange)] tabular-nums">
                            {item.index}
                          </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[#4B5563]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRODUCT LISTING (Minimalist Explore All Row) ── */}
      <section ref={productsRef.ref} className="py-16 md:py-20 bg-white border-t border-stone-200/70">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="mx-auto max-w-xl text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
              {t.corporate_orders.popular_choices || "Popular Corporate"}{" "}
              {t.corporate_orders.choices || "Gifting Choices"}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
              {t.corporate_orders.prof_desc ||
                "We go beyond just sending a gift. We deliver a meticulously crafted experience that reflects your company's values and commitment to wellness."}
            </p>
          </div>

          <h3 className="mb-6 text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[#111827]">
            {t.explore_all || "EXPLORE ALL"}
          </h3>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-5 pb-4 no-scrollbar">
            {corporateProducts.map((item, i) => {
              const itemImage = item.productimage?.startsWith("http")
                ? item.productimage
                : `${IMAGE_URL || ""}${item.productimage}`;
              const displayPrice =
                item.sellingprice > 0 ? item.sellingprice : item.price;

              return (
                <div
                  key={item.productid || i}
                  className={`group w-[68vw] sm:w-[calc(50%-0.625rem)] md:w-[calc(33.333%-0.85rem)] lg:w-[calc(20%-1rem)] shrink-0 snap-start transition-all duration-500 ${productsRef.isVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-6"
                    }`}
                >
                  <Link href={`/gift-detail/${item.productid}`} className="block">
                    {/* Square Clean Product Box */}
                    <div className="relative aspect-square w-full overflow-hidden bg-[#F4F4F5]">
                      <img
                        src={itemImage || "/placeholder.png"}
                        alt={item.productname}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      {/* Floating Dark Pill + Quick add Button */}
                      <button
                        type="button"
                        disabled={isAddingToCart === item.productid}
                        onClick={(e) => handleBuyNow(item, e)}
                        className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#18181B] px-4 py-2 text-xs font-bold text-white shadow-lg transition-all duration-200 hover:bg-[var(--olive-dark)] cursor-pointer disabled:opacity-60 opacity-100 lg:opacity-0 lg:translate-y-1 lg:group-hover:opacity-100 lg:group-hover:translate-y-0"
                      >
                        {isAddingToCart === item.productid ? (
                          <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <span>+ Quick add</span>
                        )}
                      </button>
                    </div>

                    {/* Title & Price Below */}
                    <div className="mt-3 text-left">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-[#111827] line-clamp-1 group-hover:text-[var(--olive)] transition-colors">
                        {item.productname}
                      </h4>
                      <p className="mt-1 text-xs font-medium text-[#4B5563] tabular-nums">
                        ₹{" "}
                        {Number(displayPrice).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── INQUIRY FORM (Centered Card on Light Cream Background) ── */}
      <section
        id="corporate-form"
        className="py-16 md:py-24 bg-[#FAF8F5] border-t border-stone-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            ref={formRef.ref}
            className={`mx-auto max-w-lg rounded-2xl bg-white border border-stone-200/90 p-8 sm:p-10 shadow-[0_18px_48px_rgba(18,48,45,0.08)] transition-all duration-700 ${formRef.isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-8"
              }`}
          >
            <h2 className="text-center text-2xl sm:text-3xl font-extrabold text-[#111827] mb-7">
              {t.corporate_orders.get_quote || "Corporate Inquiry Form"}
            </h2>

            {isSubmitted ? (
              <div className="flex flex-col items-center justify-center text-center animate-fade-in py-8">
                <div className="w-16 h-16 bg-[var(--olive)]/10 text-[var(--olive)] rounded-full flex items-center justify-center mb-5 border border-[var(--olive)]/20">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Inquiry Received
                </h3>
                <p className="text-gray-500 text-sm max-w-sm mx-auto mb-7">
                  Thank you for reaching out. Our corporate team will review
                  your requirements and contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="rounded-full bg-[var(--olive)] px-7 py-3 text-xs font-bold text-white hover:bg-[var(--olive-dark)] transition-colors cursor-pointer"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    {t.corporate_orders.company_name || "Company Name"}:
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter company name"
                    className="w-full rounded-full bg-[#F3F4F6] border border-transparent px-5 py-3 text-sm text-[#111827] placeholder:text-stone-400 focus:bg-white focus:border-[var(--olive)] focus:outline-none transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    {t.corporate_orders.contact_person || "Name"}:
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter Name"
                    className="w-full rounded-full bg-[#F3F4F6] border border-transparent px-5 py-3 text-sm text-[#111827] placeholder:text-stone-400 focus:bg-white focus:border-[var(--olive)] focus:outline-none transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    {t.corporate_orders.work_email || "Email"}:
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email"
                    className="w-full rounded-full bg-[#F3F4F6] border border-transparent px-5 py-3 text-sm text-[#111827] placeholder:text-stone-400 focus:bg-white focus:border-[var(--olive)] focus:outline-none transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    Phone:
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter phone number"
                    className="w-full rounded-full bg-[#F3F4F6] border border-transparent px-5 py-3 text-sm text-[#111827] placeholder:text-stone-400 focus:bg-white focus:border-[var(--olive)] focus:outline-none transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    {t.corporate_orders.quantity || "Expected Quantity"}:
                  </label>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-full bg-[#F3F4F6] border border-transparent px-5 py-3 text-sm text-[#111827] focus:bg-white focus:border-[var(--olive)] focus:outline-none transition-colors"
                    required
                  >
                    <option value="10 - 50">10 - 50 Units</option>
                    <option value="50 - 200">50 - 200 Units</option>
                    <option value="200 - 500">200 - 500 Units</option>
                    <option value="500+">500+ Units</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    {t.corporate_orders.tell_us || "Message"}:
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter message"
                    className="w-full rounded-2xl bg-[#F3F4F6] border border-transparent px-5 py-3.5 text-sm text-[#111827] placeholder:text-stone-400 focus:bg-white focus:border-[var(--olive)] focus:outline-none transition-colors resize-none"
                    required
                  />
                </div>

                <div className="pt-3 flex justify-center">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--olive)] px-9 py-3 text-sm font-bold text-white shadow-md transition-colors hover:bg-[var(--olive-dark)] disabled:opacity-50 cursor-pointer"
                  >
                    <span>
                      {isSubmitting
                        ? "Sending..."
                        : t.corporate_orders.submit_inquiry || "Submit"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
