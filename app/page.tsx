"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import {
  ArrowRight,
  ArrowUpRight,
  Star,
  ChevronRight,
  Leaf,
  Gift,
  Zap,
  Heart,
  Sparkles,
  Shield,
  Award,
  ChevronLeft,
  Check,
  BadgeCheck,
  Activity,
  Scale,
  Baby,
  ScrollText,
  Search,
  Trash2,
  ArrowDown,
  LayoutGrid,
  Wheat,
  Flame,
  Circle,
  ShieldCheck,
  PackageCheck,
  Truck,
} from "lucide-react";
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";
import { API } from "@/service/api_service";
import { API_ROUTES, IMAGE_URL } from "@/routes/api_routes";
import {
  HomeProductModel,
  ReviewModel,
  Review,
  KuralModel,
  KuralData,
  CalculatorProducts,
} from "@/models/home_model";
import { HealthGoalsData } from "@/models/product_detail_model";
import { motion } from "framer-motion";

const translations: Record<string, any> = {
  EN: en,
  TA: ta,
  HI: hi,
};

const whyChooseUs = [
  {
    icon: Star,
    title: "Quality products",
    desc: "Premium grade organic selection",
  },
  {
    icon: Sparkles,
    title: "Fresh packing",
    desc: "Packed with care for longevity",
  },
  {
    icon: Heart,
    title: "Trusted by families",
    desc: "100+ happy households",
  },
  { icon: Zap, title: "Fast delivery", desc: "Quick turnaround time" },
];

/* ── Intersection Observer Hook ── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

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

const getImageUrl = (imagePath: string) => {
  if (!imagePath) return "/placeholder.png";
  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://") ||
    imagePath.startsWith("data:")
  ) {
    return imagePath;
  }

  const cleanedBase = IMAGE_URL.endsWith("/")
    ? IMAGE_URL.slice(0, -1)
    : IMAGE_URL;
  const cleanedPath = imagePath.startsWith("/")
    ? imagePath.slice(1)
    : imagePath;

  return `${cleanedBase}/${cleanedPath}`;
};

/* ── Main Page ── */
export default function Home() {
  const [selectedLang, setSelectedLang] = useState("EN");
  const [categories, setCategories] = useState<any[]>([]);
  const [homeData, setHomeData] = useState<HomeProductModel | null>(null);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [newArrivalsProducts, setNewArrivalsProducts] = useState<any[]>([]);
  const [kuralList, setKuralList] = useState<KuralData[]>([]);
  const [userReviews, setUserReviews] = useState<Review[]>([]);
  const [favouriteProductIds, setFavouriteProductIds] = useState<number[]>([]);
  const [healthGoalsData, setHealthGoalsData] = useState<HealthGoalsData[]>([]);

  const fetchHealthGoals = async () => {
    try {
      const response = await API.post(API_ROUTES.HEALTHGOALS);
      if (response.status === 200) {
        setHealthGoalsData(response.data?.data || []);
      }
    } catch (err) {
      console.error("Error fetching health goals:", err);
    }
  };

  const fetchFavourites = async () => {
    if (localStorage.getItem("isLoggedIn") === "true") {
      try {
        const response = await API.post(API_ROUTES.GETFAVOURITE);
        if (response.status === 200) {
          const list = response.data?.data || [];
          setFavouriteProductIds(list.map((fav: any) => fav.productid));
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setFavouriteProductIds([]);
    }
  };

  const fetchKural = async () => {
    try {
      const response = await API.post(API_ROUTES.GETKURAL);
      if (response.status === 200) {
        console.log("Fetched kural:", response.data);
        const kuralModel: KuralModel = response.data;
        setKuralList(kuralModel.data ?? []);
      } else {
        setKuralList([]);
      }
    } catch (error) {
      console.error("Error fetching kural:", error);
      setKuralList([]);
    }
  };

  useEffect(() => {
    fetchFavourites();
    window.addEventListener("favoritesUpdated", fetchFavourites);
    window.addEventListener("loginSuccess", fetchFavourites);
    return () => {
      window.removeEventListener("favoritesUpdated", fetchFavourites);
      window.removeEventListener("loginSuccess", fetchFavourites);
    };
  }, []);

  // Fetch categories on mount

  const fetchCategories = async () => {
    const response = await API.post(API_ROUTES.CATEGORIES, { type: "all", status: "active" });
    if (response.status === 200) {
      console.log("Fetched categories:", response.data);
      setCategories(response.data["data"] || []);
    } else {
      setCategories([]);
    }
  };

  const fetchHomeProducts = async () => {
    try {
      const response = await API.post(API_ROUTES.HOMEPRODUCTS);
      if (response.status === 200) {
        console.log("Fetched home products:", response.data);
        setHomeData(response.data);
      }
    } catch (err) {
      console.error("Error fetching home products:", err);
    }
  };

  const fetchFeaturedProducts = async () => {
    try {
      const response = await API.post(API_ROUTES.FEATURED, {
        page: 1,
        limit: 20,
      });
      if (response.data && response.data.success) {
        setFeaturedProducts(response.data.products || []);
      }
    } catch (err) {
      console.error("Error fetching featured products:", err);
    }
  };

  const fetchNewArrivalsProducts = async () => {
    try {
      const response = await API.post(API_ROUTES.NEWARRIVALS, {
        page: 1,
        limit: 20,
      });
      if (response.data && response.data.success) {
        setNewArrivalsProducts(response.data.products || []);
      }
    } catch (err) {
      console.error("Error fetching new arrivals products:", err);
    }
  };

  const fetchUserReviews = async () => {
    try {
      const response = await API.post(API_ROUTES.GETALLUSERREVIEWS);
      if (response.status === 200) {
        console.log("Fetched user reviews:", response.data);
        const reviewModel: ReviewModel = response.data;
        setUserReviews(reviewModel.data || []);
      }
    } catch (err) {
      console.error("Error fetching user reviews:", err);
    }
  };

  useEffect(() => {
    fetchKural();
    fetchCategories();
    fetchHomeProducts();
    fetchFeaturedProducts();
    fetchNewArrivalsProducts();
    fetchUserReviews();
    fetchHealthGoals();
  }, []);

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

  let dailyKural: KuralData | null = null;
  if (kuralList && kuralList.length > 0) {
    const dayIndex =
      Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % kuralList.length;
    dailyKural = kuralList[dayIndex];
  }

  return (
    <div className="min-h-screen bg-[var(--site-bg)] overflow-x-hidden">
      <HeroSection t={t} />

      {/* Corporate Trust Strip Section */}
      <section className="relative border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 divide-y divide-stone-200/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {[
              {
                index: "01",
                key: "trust_point_1",
                subKey: "trust_sub_1",
                label: "Carefully Sourced",
                subLabel: "Direct Farm Origin",
                icon: Wheat,
              },
              {
                index: "02",
                key: "trust_point_2",
                subKey: "trust_sub_2",
                label: "Quality Checked",
                subLabel: "FSSAI & Lab Tested",
                icon: ShieldCheck,
              },
              {
                index: "03",
                key: "trust_point_3",
                subKey: "trust_sub_3",
                label: "Hygienically Packed",
                subLabel: "Sealed Freshness",
                icon: PackageCheck,
              },
              {
                index: "04",
                key: "trust_point_4",
                subKey: "trust_sub_4",
                label: "Delivered to Your Door",
                subLabel: "Pan-India Dispatch",
                icon: Truck,
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.key}
                  className={`group relative flex items-center gap-4 px-5 py-6 transition-colors duration-300 hover:bg-[#FAF8F5] sm:px-6 lg:py-7 ${idx % 2 === 0 ? "sm:border-r sm:border-stone-200/80 lg:border-r-0" : ""
                    } ${idx < 2 ? "sm:border-b sm:border-stone-200/80 lg:border-b-0" : ""}`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-[#FAF8F5] text-[var(--olive)] transition-all duration-300 group-hover:border-[var(--olive)] group-hover:bg-[var(--olive)] group-hover:text-white">
                    <Icon className="h-5 w-5 stroke-[1.8]" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="text-[10px] font-bold tracking-[0.18em] text-[var(--orange)] tabular-nums">
                        {item.index}
                      </span>
                      <span className="h-px w-3 bg-stone-300" />
                      <span className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                        {t[item.subKey] || item.subLabel}
                      </span>
                    </div>
                    <p className="truncate text-xs font-bold uppercase tracking-[0.07em] text-[var(--foreground)] transition-colors duration-300 group-hover:text-[var(--olive-dark)] sm:text-[13px]">
                      {t[item.key] || item.label}
                    </p>
                  </div>

                  <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-[var(--olive)] transition-all duration-300 group-hover:w-full" />
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <CategoriesSection t={t} categories={categories} />
      <KuralTrustRow t={t} kuraldata={dailyKural} kuralList={kuralList} />
      <FeaturedSection t={t} products={featuredProducts} />
      <GiftingSection
        t={t}
        giftHampers={homeData?.data?.gifthampers}
        poojaHampers={homeData?.data?.poojahampers}
      />
      <WhyChooseUsSection t={t} />
      <HealthGoalsSection t={t} goals={healthGoalsData} />
      <HealthBenefitsSection t={t} />
      {/* ──── Full Size Sticky Background Banner Section ──── */}
      <section className="relative isolate w-full min-h-[560px] md:min-h-[680px] overflow-hidden bg-[#0B171D] flex items-center">
        {/* Sticky / Fixed Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat md:bg-fixed"
          style={{
            backgroundImage: "url('https://nilanuts.com/cdn/shop/files/corporate_gifting_bannr.png?v=1709028937&width=1400')",
          }}
        />

        {/* Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 md:px-12 lg:px-16">
          <div className="max-w-xl text-left text-white">
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-white">
              {t.banner_title || "Pure Nutrition, Rooted in Tradition"}
            </h2>

            <p className="mt-4 max-w-lg text-sm font-normal leading-7 text-white/85 sm:text-[15px]">
              {t.banner_subtitle ||
                "Discover premium natural ingredients carefully sourced to support a healthier lifestyle for you and your family."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/about-us"
                className="inline-flex items-center justify-center border border-white/85 px-7 py-3 text-xs font-semibold tracking-wide text-white transition-colors duration-200 hover:bg-white hover:text-[#0B171D] sm:text-[13px]"
              >
                {t.view_more || "View More"}
              </Link>

              <Link
                href="/shop"
                className="inline-flex items-center justify-center border border-white/85 px-7 py-3 text-xs font-semibold tracking-wide text-white transition-colors duration-200 hover:bg-white hover:text-[#0B171D] sm:text-[13px]"
              >
                {t.shop_now || "Shop Now"}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <NewArrivalsSection t={t} products={newArrivalsProducts} />
      <NutritionPlanner t={t} />
      {/* <SubscriptionPlans t={t} /> */}
      <TestimonialsSection t={t} reviews={userReviews} />
      {/* <CertificationsSection t={t} /> */}
      {/* <VideoTestimonialsSection /> */}
      <SustainabilityAndPackagingSection t={t} />
    </div>
  );
}

//  HEALTH BENEFITS SECTION (REDESIGNED)
//  ══════════════════════════════════════════════════════════════ */
function HealthBenefitsSection({ t }: { t: any }) {
  const [activeCategory, setActiveCategory] = useState<
    "nuts" | "millets" | "spices"
  >("nuts");

  const benefitsMap: Record<string, any[]> = {
    nuts: t.health_benefits_data?.nuts || [],
    millets: t.health_benefits_data?.millets || [],
    spices: t.health_benefits_data?.spices || [],
  };

  const activeBenefits = benefitsMap[activeCategory] || [];
  const categories: Array<"nuts" | "millets" | "spices"> = [
    "nuts",
    "millets",
    "spices",
  ];

  return (
    <section className="bg-[#EDFCEB] py-16 md:py-20 border-t border-stone-200/70">
      <div className="mx-auto max-w-6xl px-6">
        {/* Centered Header (Reference Image 2 Style) */}
        <div className="mb-10 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
            {t.health_advantage_headline_1} {t.health_advantage_headline_2}{" "}
            {t.health_advantage_headline_3}
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm font-medium text-[#1F2937] sm:text-base">
            {t.health_advantage_desc ||
              "Every ingredient is hand-selected from certified farms and packed fresh to preserve maximum nutritional value."}
          </p>

          {/* Category Switcher */}
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${isActive
                    ? "bg-[var(--olive)] text-white border-[var(--olive)]"
                    : "bg-white text-[#111827] border-stone-300 hover:border-[var(--olive)] hover:text-[var(--olive)]"
                    }`}
                >
                  {t.sections?.[cat] || cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean White Cards Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {activeBenefits.slice(0, 3).map((benefit: any, idx: number) => (
            <div
              key={(benefit.name || "benefit") + idx}
              className="flex flex-col justify-between bg-white p-8 shadow-[0_6px_24px_rgba(0,0,0,0.06)] text-left transition-shadow duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.1)]"
            >
              <p className="mb-6 text-sm leading-relaxed text-[#4B5563] sm:text-[15px]">
                {benefit.desc}
              </p>

              <h3 className="text-sm font-bold text-[#111827] sm:text-[15px]">
                {benefit.name}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// -----------------------------------  HERO SECTION

function HeroSection({ t }: { t: any }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  return (
    <section className="relative isolate w-full min-h-[460px] sm:min-h-[520px] lg:min-h-[560px] overflow-hidden border-b border-stone-200 bg-[#F4EBDC] selection:bg-[var(--olive)] selection:text-white flex items-center">
      {/* Background Banner Image */}
      <Image
        src="/bg_banner.png"
        alt="Tradizions Millets, Nuts and Gift Hampers"
        fill
        priority
        sizes="100vw"
        className={`object-cover object-[72%_center] md:object-right transition-all duration-1000 ease-out ${loaded ? "scale-100 opacity-100" : "scale-105 opacity-0"
          }`}
      />

      {/* Warm Cream Left Editorial Scrim (Reference Banner Style) */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F4EBDC] via-[#F4EBDC]/85 to-transparent sm:via-[#F4EBDC]/70 md:w-[68%]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#F4EBDC]/75 via-transparent to-transparent md:hidden" />

      {/* Content Area */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 py-16 sm:px-10 md:px-12 lg:py-20">
        <div className="max-w-xl text-left">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: "easeOut" }}
            className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--olive-dark)]"
          >
            {t.hero_subheadline_new ||
              "TRADIZIONS - Millets, Traditional Rice, Millet Gifts & Natural Products"}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease: "easeOut" }}
            className="text-4xl sm:text-5xl lg:text-[54px] font-medium leading-[1.08] tracking-[-0.02em] text-[#1B1917]"
          >
            {t.hero_headline_new || "Traditional Goodness. Natural Living."}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.25, ease: "easeOut" }}
            className="mt-4 max-w-md text-sm sm:text-base font-normal leading-relaxed text-[#3F3A34]"
          >
            {t.hero_supporting_text_new ||
              "Pure heritage millets crafted for wholesome, everyday family nutrition."}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.35, ease: "easeOut" }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <Link
              href="/shop"
              className="group inline-flex items-center gap-2.5 rounded-full bg-[var(--olive)] px-6 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[var(--olive-dark)]"
            >
              <span>{t.hero_btn_shop_home_new || "SHOP FOR HOME"}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/gifts"
              className="inline-flex items-center rounded-full border border-[#1B1917]/25 bg-white/75 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1B1917] backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--olive)] hover:bg-white"
            >
              {t.hero_btn_explore_gifts_new || "EXPLORE GIFTS"}
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Bottom Indicator Bars */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
        <span className="h-[3px] w-6 rounded-full bg-white" />
        <span className="h-[3px] w-6 rounded-full bg-white/45" />
        <span className="h-[3px] w-6 rounded-full bg-white/45" />
      </div>
    </section>
  );
}
// ----------------------------------- CATEGORIES

const getCategoryImageUrl = (imagePath: string) => {
  if (!imagePath) return "/placeholder.png";
  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://") ||
    imagePath.startsWith("data:")
  ) {
    return imagePath;
  }

  const cleanedBase = IMAGE_URL.endsWith("/")
    ? IMAGE_URL.slice(0, -1)
    : IMAGE_URL;
  const cleanedPath = imagePath.startsWith("/")
    ? imagePath.slice(1)
    : imagePath;

  return `${cleanedBase}/${cleanedPath}`;
};

function CategoriesSection({ t, categories }: { t: any; categories: any[] }) {
  const { ref, isVisible } = useInView();
  const displayCategories =
    categories && categories.length > 0 ? categories : [];

  return (
    <section ref={ref} className="py-16 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-12 transition-all duration-500 opacity-100 translate-y-0">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
            {t.categories_title || "Our Categories"}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
          {displayCategories.map((cat, idx) => {
            const imageUrl = getCategoryImageUrl(cat.categoryimage);

            return (
              <Link
                href={`/shop?category=${encodeURIComponent(cat.categoryname || "")}`}
                key={idx}
                className="group relative block aspect-[4/3.6] overflow-hidden rounded-2xl bg-[#FAF8F5] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                style={{
                  transitionDelay: isVisible ? `${idx * 100}ms` : "0ms",
                }}
              >
                <img
                  src={imageUrl}
                  alt={cat.categoryname || ""}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-4 sm:p-5">
                  <h3 className="text-base sm:text-lg font-bold leading-snug tracking-tight text-white line-clamp-2">
                    {cat.categoryname || ""}
                  </h3>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--foreground)] shadow-sm transition-transform duration-300 group-hover:scale-110">
                    <ArrowUpRight className="h-4 w-4 stroke-[2.2]" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// -----------------------------------  FEATURED PRODUCTS

function FeaturedSection({ t, products }: { t: any; products?: any[] }) {
  const { ref, isVisible } = useInView();
  const displayProducts = products && products.length > 0 ? products : [];

  return (
    <section
      ref={ref}
      className="py-16 bg-[var(--site-bg)] relative overflow-hidden"
    >
      {/* Organic Background Blobs */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-[var(--olive)]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 -right-40 w-[400px] h-[400px] bg-[var(--orange)]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div
          className={`flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6 transition-all duration-500 opacity-100 translate-y-0`}
        >
          <div className="space-y-3 text-left">
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
              {t.featured_products}
            </h2>
            <p className="text-sm font-medium text-[var(--dark-grey)] max-w-md">
              {t.featured_desc}
            </p>
          </div>
          <Link
            href="/featured"
            className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase text-[var(--olive)] relative"
          >
            <span className="relative">
              {t.explore_all}

              {/* Animated underline */}
              <span className="absolute left-0 -bottom-1 w-0 h-[1.5px] bg-[var(--olive)] transition-all duration-300 group-hover:w-full"></span>
            </span>

            <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 text-[var(--olive)]" />
          </Link>
        </div>

        {/* Product Horizontal Scroll */}
        {displayProducts.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <Leaf className="w-8 h-8 text-gray-300 mb-3" />
            <p className="text-[var(--dark-grey)] font-medium text-sm">
              No products found.
            </p>
          </div>
        ) : (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-2 md:gap-6 pb-8 -mx-6 px-6 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {displayProducts.map((product, idx) => (
              <div
                key={
                  product.productid !== undefined
                    ? product.productid
                    : product.id
                }
                className="w-[60vw] sm:w-[calc(50%-0.25rem)] md:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] snap-start flex-shrink-0"
              >
                <ProductCard
                  product={product}
                  isVisible={isVisible}
                  delay={idx * 150}
                />
              </div>
            ))}
            {/* View All Card */}
            {displayProducts.length > 10 && (
              <div className="w-[60vw] sm:w-[calc(50%-0.25rem)] md:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] snap-start flex-shrink-0 flex">
                <Link
                  href="/featured"
                  className="flex-1 group relative bg-white border border-[var(--olive)]/30 rounded-2xl overflow-hidden flex flex-col items-center justify-center transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)] hover:border-[var(--olive)]/50 min-h-[350px]"
                >
                  <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4 group-hover:bg-[var(--olive)] transition-colors duration-300 shadow-sm group-hover:shadow-md">
                    <ArrowRight className="w-6 h-6 text-[var(--dark-grey)] group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--foreground)] group-hover:text-[var(--olive)] transition-colors">
                    {t.explore_all || "View All"}
                  </h3>
                  <p className="text-xs text-[var(--dark-grey)] mt-2 font-medium">
                    Explore more products
                  </p>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// -----------------------------------  GIFT & POOJA SECTION

function GiftingSection({
  t,
  giftHampers: apiGiftHampers,
  poojaHampers: apiPoojaHampers,
}: {
  t: any;
  giftHampers?: any[];
  poojaHampers?: any[];
}) {
  const { ref, isVisible } = useInView();
  const displayHampers =
    apiGiftHampers && apiGiftHampers.length > 0
      ? [...apiGiftHampers, ...(apiPoojaHampers || [])]
      : [];

  return (
    <section ref={ref} className="py-16 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col gap-20">
          {/* ── Artisanal Gift Hampers ── */}
          <div
            className={`space-y-10 transition-all duration-500 opacity-100 translate-x-0`}
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-100 pb-6">
              <div className="text-left">
                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
                  {t.gift}
                </h2>
              </div>
              <Link
                href="/gifts"
                className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase text-[var(--olive)] relative"
              >
                <span className="relative">
                  {t.view_all}

                  {/* Animated underline */}
                  <span className="absolute left-0 -bottom-1 w-0 h-[1.5px] bg-[var(--olive)] transition-all duration-300 group-hover:w-full"></span>
                </span>

                <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 text-[var(--olive)]" />
              </Link>
            </div>

            {displayHampers.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <Gift className="w-8 h-8 text-gray-300 mb-3" />
                <p className="text-[var(--dark-grey)] font-medium text-sm">
                  No gifts found.
                </p>
              </div>
            ) : (
              <div className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-8 -mx-6 px-6 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {displayHampers.map((item, idx) => {
                  const id =
                    item.productid !== undefined ? item.productid : item.id;
                  const name = item.productname || item.name;
                  const price = item.sellingprice || item.price || 0;
                  const originalPrice =
                    item.price !== undefined &&
                      item.sellingprice !== undefined &&
                      item.price > item.sellingprice
                      ? item.price
                      : null;
                  const image = item.productimage
                    ? getImageUrl(item.productimage)
                    : item.image || "/placeholder.png";
                  const desc =
                    item.desc ||
                    "Tradizions premium traditional wellness hamper.";

                  return (
                    <div
                      key={id}
                      className="w-[78vw] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] snap-start flex-shrink-0"
                    >
                      <Link
                        href={
                          id
                            ? `/gift-detail/${id}?productid=${id}&bid=${item.bid || 1}`
                            : "/gifts"
                        }
                        className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-stone-200 shadow-sm hover:shadow-xl transition-all duration-500"
                      >
                        <img
                          src={image}
                          alt={name}
                          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${(item.availablestock ?? 0) <= 0
                            ? "grayscale opacity-60"
                            : ""
                            }`}
                        />

                        {/* Dark Bottom Gradient Overlay */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                        {(item.availablestock ?? 0) <= 0 && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px] z-10">
                            <span className="bg-red-500/90 text-white text-[9px] font-black px-3 py-1 rounded-full tracking-[0.2em] shadow-xl">
                              OUT OF STOCK
                            </span>
                          </div>
                        )}

                        {/* Bottom Left Text Overlay */}
                        <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-left text-white">
                          <h4 className="text-lg sm:text-xl font-bold leading-snug tracking-tight line-clamp-1">
                            {name}
                          </h4>
                          <p className="mt-1 text-xs text-white/85 font-medium line-clamp-1">
                            {desc}
                          </p>
                          <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-sm font-extrabold text-white tabular-nums">
                              ₹{Number(price).toLocaleString("en-IN")}
                            </span>
                            {originalPrice && originalPrice > price && (
                              <span className="text-[11px] text-white/60 line-through tabular-nums">
                                ₹{Number(originalPrice).toLocaleString("en-IN")}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    </div>
                  );
                })}
                {/* View All Card */}
                {displayHampers.length > 10 && (
                  <div className="w-[78vw] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] snap-start flex-shrink-0 flex">
                    <Link
                      href="/gifts"
                      className="flex-1 group relative aspect-[3/4] bg-[#FAF8F5] rounded-2xl p-6 border border-stone-200 hover:border-[var(--olive)] hover:bg-white transition-all duration-500 hover:shadow-xl flex flex-col items-center justify-center"
                    >
                      <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm group-hover:bg-[var(--olive)] transition-colors duration-300">
                        <ArrowRight className="w-6 h-6 text-[var(--dark-grey)] group-hover:text-white transition-colors duration-300" />
                      </div>
                      <h3 className="text-lg font-bold text-[var(--foreground)] group-hover:text-[var(--olive)] transition-colors">
                        {t.view_all || "View All"}
                      </h3>
                      <p className="text-xs text-[var(--dark-grey)] mt-2 font-medium">
                        Explore more hampers
                      </p>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function WhyChooseUsSection({ t }: { t: any }) {
  const { ref } = useInView();

  return (
    <section ref={ref} className="py-12 md:py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
          {/* Left Side: Full-Bleed Image */}
          <div className="relative min-h-[340px] sm:min-h-[440px] lg:min-h-[540px] w-full overflow-hidden">
            <img
              src="/why_us.jpeg"
              alt="Quality organic products"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Right Side: Soft Green Panel with Bold Title & Features */}
          <div className="flex flex-col justify-center items-start bg-[#EDFCEB] px-8 py-12 text-left sm:px-12 sm:py-16 lg:px-16">
            <h2 className="mb-7 text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
              {t.why_choose || "Why Choose Us"}
            </h2>

            <div className="mb-9 space-y-4 text-sm leading-relaxed text-[#374151] sm:text-[15px]">
              {whyChooseUs.map((item, idx) => (
                <p key={idx}>
                  <strong className="font-bold text-[#111827]">
                    {t.features?.[idx * 2] || item.title}:
                  </strong>{" "}
                  {t.features?.[idx * 2 + 1] || item.desc}
                </p>
              ))}
            </div>

            <Link
              href="/contact-us"
              className="inline-flex items-center justify-center bg-[#111312] px-7 py-3.5 text-xs font-semibold tracking-wide text-white transition-colors duration-200 hover:bg-[var(--olive-dark)] sm:text-sm"
            >
              {t.contactUs || "Contact us"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
// -----------------------------------  TESTIMONIALS

function TestimonialsSection({ t, reviews }: { t: any; reviews?: Review[] }) {
  const { ref, isVisible } = useInView();

  const users = [
    "Ravi Kumar",
    "Anita Sharma",
    "Suresh Babu",
    "Priya Nair",
    "Karthik Raj",
  ];

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    const first = parts[0]?.charAt(0) || "";
    const last = parts[1]?.charAt(0) || "";
    return (first + last).toUpperCase();
  };

  const listToRender =
    reviews && reviews.length > 0
      ? reviews.map((r) => ({
        name: r.username || "Anonymous User",
        role: "Verified Buyer",
        text: r.review || "",
        rating: Math.round(r.rating || 5),
        avatar: getInitials(r.username || "Anonymous"),
      }))
      : [];

  if (listToRender.length === 0) {
    return null;
  }

  return (
    <section
      ref={ref}
      className="py-16 bg-[var(--site-bg)] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div
          className={`max-w-2xl mx-auto text-center space-y-3 transition-all duration-500 opacity-100 translate-y-0`}
        >
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917] text-center">
            {t.loved}
          </h2>
          <p className="text-[var(--dark-grey)] text-sm max-w-lg mx-auto font-medium">
            {t.community_desc}
          </p>
        </div>

        {listToRender.length > 5 ? (
          /* AUTO-SCROLLING MARQUEE CONTAINER */
          <div className="relative w-full overflow-hidden group mt-10">
            {/* Gradient Overlays for smooth edges */}
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[var(--site-bg)] to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[var(--site-bg)] to-transparent z-10 pointer-events-none" />

            <div className="flex animate-marquee-slow whitespace-nowrap gap-6 py-6 px-6 hover:pause-animation">
              {[
                ...listToRender,
                ...listToRender,
                ...listToRender,
                ...listToRender,
              ].map((item, idx) => {
                return (
                  <div
                    key={idx}
                    className="w-[300px] md:w-[340px] flex-shrink-0 bg-white border border-gray-200 rounded-none p-8 shadow-sm hover:border-[var(--orange)] hover:shadow-md transition-all duration-500 flex flex-col justify-between group/card relative overflow-hidden whitespace-normal"
                  >
                    {/* Top accent line */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-[var(--olive-dark)] opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />

                    <div className="space-y-5 relative z-10">
                      <div className="flex items-center gap-1">
                        {[...Array(item.rating)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-3.5 h-3.5 text-amber-500 fill-amber-500"
                          />
                        ))}
                      </div>
                      <p className="text-[var(--dark-grey)] text-sm font-medium leading-relaxed  line-clamp-5">
                        &ldquo;{item.text}&rdquo;
                      </p>
                    </div>

                    <div className="flex items-center gap-4 pt-6 mt-6 border-t border-gray-100 relative z-10">
                      <div className="w-10 h-10 rounded-none bg-gray-50 flex items-center justify-center text-xs font-bold text-[var(--olive-dark)] border border-gray-200">
                        {item.avatar}
                      </div>
                      <div className="text-left">
                        <h4 className="text-xs font-bold text-[var(--foreground)] uppercase tracking-widest">
                          {item.name}
                        </h4>
                        <p className="text-[9px] font-bold text-[var(--dark-grey)] tracking-[0.2em] uppercase mt-0.5">
                          {item.role}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* HORIZONTAL STATIC GRID */
          <div className="flex flex-row flex-wrap justify-center gap-6 py-10 px-6 mt-10">
            {listToRender.map((item, idx) => {
              return (
                <div
                  key={idx}
                  className="w-[300px] md:w-[340px] flex-shrink-0 bg-white border border-gray-200 rounded-none p-8 shadow-sm hover:border-[var(--orange)] hover:shadow-md transition-all duration-500 flex flex-col justify-between group/card relative overflow-hidden"
                >
                  {/* Top accent line */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-[var(--olive-dark)] opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />

                  <div className="space-y-5 relative z-10">
                    <div className="flex items-center gap-1">
                      {[...Array(item.rating)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5 text-amber-500 fill-amber-500"
                        />
                      ))}
                    </div>
                    <p className="text-[var(--dark-grey)] text-sm font-medium leading-relaxed  line-clamp-5">
                      &ldquo;{item.text}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-4 pt-6 mt-6 border-t border-gray-100 relative z-10">
                    <div className="w-10 h-10 rounded-none bg-gray-50 flex items-center justify-center text-xs font-bold text-[var(--olive-dark)] border border-gray-200">
                      {item.avatar}
                    </div>
                    <div className="text-left">
                      <h4 className="text-xs font-bold text-[var(--foreground)] uppercase tracking-widest">
                        {item.name}
                      </h4>
                      <p className="text-[9px] font-bold text-[var(--dark-grey)] tracking-[0.2em] uppercase mt-0.5">
                        {item.role}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Global Rating Tag */}
        <div
          className={`mt-10 flex flex-col items-center gap-3 transition-all duration-500 delay-500 opacity-100`}
        >
          <div className="flex -space-x-3">
            {users.map((name, i) => (
              <div
                key={i}
                className="w-10 h-10 rounded-none border-2 border-white flex items-center justify-center text-[var(--olive-dark)] text-xs font-bold bg-gray-100"
              >
                {getInitials(name)}
              </div>
            ))}

            {/* Count */}
            <div className="w-10 h-10 rounded-none border-2 border-white bg-[var(--olive-dark)] flex items-center justify-center text-white text-[10px] font-bold">
              +2k
            </div>
          </div>

          <p className="text-[10px] font-bold text-[var(--dark-grey)] tracking-[0.2em] uppercase">
            {t.trusted}
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes marquee-slow {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee-slow {
          animation: marquee-slow 40s linear infinite;
        }
        .hover\\:pause-animation:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}

// -----------------------------------  KURAL & TRUST ROW (Premium Look)

function KuralTrustRow({
  t,
  kuraldata,
  kuralList = [],
}: {
  t: any;
  kuraldata: KuralData | null;
  kuralList?: KuralData[];
}) {
  const slides = kuralList.length > 0 ? kuralList : kuraldata ? [kuraldata] : [];
  const initialIdx = kuraldata
    ? Math.max(
      0,
      slides.findIndex((item) => item.kuralid === kuraldata.kuralid),
    )
    : 0;
  const [activeIdx, setActiveIdx] = useState(initialIdx);

  const activeKural = slides[activeIdx] || kuraldata;
  if (!activeKural || !activeKural.kural) return null;

  const slideImages = [
    "https://images.unsplash.com/photo-1710149468014-3d0eb40caaeb?q=80&w=700&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=600&auto=format&fit=crop",
    "/bg_banner.png",
  ];

  const formatKural = (kuralText: string | undefined | null) => {
    if (!kuralText) return "";

    const cleanText = kuralText
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/\r?\n/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const words = cleanText.split(" ");

    return (
      <>
        <span className="block">{words.slice(0, 4).join(" ")}</span>
        <span className="block">{words.slice(4, 7).join(" ")}</span>
      </>
    );
  };

  const handlePrev = () => {
    if (slides.length <= 1) return;
    setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    if (slides.length <= 1) return;
    setActiveIdx((prev) => (prev + 1) % slides.length);
  };

  const dotCount = Math.min(3, Math.max(1, slides.length));

  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-stone-200/80 bg-[#F6F5F2] shadow-sm">
          {/* Right Warm Tan Split Panel (Reference Image Style) */}
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[50%] bg-[#CFA072] lg:block">
            {/* Organic Torn-Edge Divider */}
            <svg
              viewBox="0 0 40 400"
              preserveAspectRatio="none"
              className="absolute -left-7 top-0 h-full w-8 text-[#CFA072]"
              fill="currentColor"
            >
              <path d="M40,0 L40,400 L14,400 C24,375 8,350 20,320 C30,295 10,270 22,240 C32,215 12,185 24,155 C34,128 10,95 22,65 C30,42 14,20 22,0 Z" />
            </svg>
          </div>

          {/* Decorative Corner Arcs & Dot Grids */}
          <div className="pointer-events-none absolute -left-8 -top-8 h-24 w-24 rounded-full border-2 border-[#CFA072]/60" />
          <div className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full border-2 border-white/40 z-10" />
          <div className="pointer-events-none absolute left-10 bottom-6 hidden grid-cols-6 gap-1.5 sm:grid opacity-35">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className="h-1 w-1 rounded-full bg-stone-500" />
            ))}
          </div>
          <div className="pointer-events-none absolute right-14 top-6 hidden grid-cols-6 gap-1.5 lg:grid opacity-35 z-10">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className="h-1 w-1 rounded-full bg-stone-800" />
            ))}
          </div>

          {/* Left / Right Navigation Arrows */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous Kural"
                onClick={handlePrev}
                className="absolute left-2 sm:left-3 top-1/2 z-30 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-stone-700 shadow-xs hover:bg-white hover:text-[var(--olive-dark)] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next Kural"
                onClick={handleNext}
                className="absolute right-2 sm:right-3 top-1/2 z-30 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-stone-700 shadow-xs hover:bg-white hover:text-[var(--olive-dark)] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Main Split Content */}
          <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-8 py-12 sm:px-14 lg:py-14">
            {/* Left Side: Kural Verse & CTA */}
            <div className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start">
              <span className="italic text-lg sm:text-xl font-semibold text-[var(--olive)] mb-1">
                {t.kural_title || "Thinam Oru Kural"}
              </span>

              <h3 className="text-lg sm:text-2xl md:text-[26px] font-black leading-snug tracking-tight text-[#A67546] mb-3">
                {formatKural(activeKural.kural)}
              </h3>

              {activeKural.meaning && (
                <p className="text-xs sm:text-sm font-medium text-stone-600 leading-relaxed max-w-md mb-6">
                  {activeKural.meaning}
                </p>
              )}

              <div className="flex items-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--olive-dark)] px-6 py-2.5 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-sm transition-all duration-200 hover:bg-[var(--olive)] hover:-translate-y-0.5"
                >
                  <span>THIRUKKURAL • {activeKural.kuralid || ""}</span>
                </Link>
                <ArrowRight className="hidden sm:block h-5 w-5 text-[#A67546]" />
              </div>
            </div>

            {/* Right Side: Showcase Image */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-full max-w-md aspect-[16/10] overflow-hidden rounded-2xl border-4 border-white/85 shadow-xl bg-white">
                <img
                  src={slideImages[activeIdx % slideImages.length]}
                  alt="Tradizions heritage grains"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Bottom Indicator Dots */}
          <div className="relative z-20 pb-4 flex items-center justify-center gap-2">
            {Array.from({ length: dotCount }).map((_, idx) => {
              const isCurrent = activeIdx % dotCount === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Kural slide ${idx + 1}`}
                  onClick={() => setActiveIdx(idx % slides.length)}
                  className={`h-2.5 w-2.5 rounded-full transition-colors cursor-pointer ${isCurrent ? "bg-stone-900" : "bg-stone-400/70 hover:bg-stone-600"
                    }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

// -----------------------------------  HEALTH GOALS SECTION

function HealthGoalsSection({ t, goals }: { t: any; goals: any[] }) {
  const { ref } = useInView();

  const displayGoals = goals && goals.length > 0 ? goals : [];

  return (
    <section
      ref={ref}
      className="py-16 md:py-20 bg-[#F3FAF3] relative border-t border-stone-200/70"
    >
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Clean Left-Aligned Header (Reference Image 1 Style) */}
        <div className="mb-10 text-left">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
            {t.health_goals_title || "Shop by Health Goals"}
          </h2>
          {t.health_goals_desc && (
            <p className="mt-2 text-sm text-stone-600 max-w-xl">
              {t.health_goals_desc}
            </p>
          )}
        </div>

        {displayGoals.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center bg-white border border-stone-200">
            <p className="text-stone-500 font-medium text-sm">
              No health goals found.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayGoals.map((goal, idx) => {
              const image = getImageUrl(goal.goalimage);

              return (
                <Link
                  href={`/health-goal-products?goalid=${goal.goalid}`}
                  key={goal.goalid || idx}
                  className="group block"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                    <img
                      src={image}
                      alt={goal.goalname || ""}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-sm sm:text-[15px] font-medium text-[#111827] transition-colors group-hover:text-[var(--olive)]">
                    <span>{goal.goalname}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function NutritionPlanner({ t }: { t: any }) {
  const { ref, isVisible } = useInView();
  const [nutsProducts, setNutsProducts] = useState<CalculatorProducts[]>([]);
  const [milletsProducts, setMilletsProducts] = useState<CalculatorProducts[]>(
    [],
  );
  const [spicesProducts, setSpicesProducts] = useState<CalculatorProducts[]>(
    [],
  );
  const [allProducts, setAllProducts] = useState<CalculatorProducts[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<
    CalculatorProducts[]
  >([]);
  const [plannerData, setPlannerData] = useState<
    Record<number, { grams: number; days: number; members: number }>
  >({});
  const [isBuying, setIsBuying] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [resNuts, resMillets, resSpices] = await Promise.all([
          API.post(API_ROUTES.CALCULATORPRODUCTS, {
            categoryid: 1,
            bid: 2,
          }).catch(() => ({ data: { data: [] } })),
          API.post(API_ROUTES.CALCULATORPRODUCTS, {
            categoryid: 4,
            bid: 2,
          }).catch(() => ({ data: { data: [] } })),
          API.post(API_ROUTES.CALCULATORPRODUCTS, {
            categoryid: 6,
            bid: 2,
          }).catch(() => ({ data: { data: [] } })),
        ]);

        const nuts = (resNuts.data?.data || [])
          .filter((p: any) => Number(p.weight) === 1)
          .map((p: any) => ({
            ...p,
            categoryid: 1,
          }));
        const millets = (resMillets.data?.data || [])
          .filter((p: any) => Number(p.weight) === 1)
          .map((p: any) => ({
            ...p,
            categoryid: 2,
          }));
        const spices = (resSpices.data?.data || [])
          .filter((p: any) => Number(p.weight) === 1)
          .map((p: any) => ({
            ...p,
            categoryid: 3,
          }));

        setNutsProducts(nuts);
        setMilletsProducts(millets);
        setSpicesProducts(spices);
        setAllProducts([...nuts, ...millets, ...spices]);
      } catch (err) {
        console.error("Error fetching calculator products", err);
      }
    };
    fetchProducts();
  }, []);

  const handleToggleProduct = (product: CalculatorProducts) => {
    if (selectedProducts.find((p) => p.productid === product.productid)) {
      setSelectedProducts((prev) =>
        prev.filter((p) => p.productid !== product.productid),
      );
      setPlannerData((prev) => {
        const newData = { ...prev };
        delete newData[product.productid!];
        return newData;
      });
    } else {
      setSelectedProducts((prev) => [...prev, product]);
      setPlannerData((prev) => ({
        ...prev,
        [product.productid!]: { grams: 20, days: 30, members: 4 },
      }));
    }
  };

  const handleClearAll = () => {
    setSelectedProducts([]);
    setPlannerData({});
  };

  const handleRemoveItem = (productid: number) => {
    setSelectedProducts((prev) =>
      prev.filter((p) => p.productid !== productid),
    );
    setPlannerData((prev) => {
      const newData = { ...prev };
      delete newData[productid];
      return newData;
    });
  };

  const calculateRow = (product: CalculatorProducts) => {
    const data = plannerData[product.productid!] || {
      grams: 0,
      days: 0,
      members: 0,
    };
    const qtyPerPerson = (data.grams * data.days) / 1000;
    const price = product.sellingprice || product.price || 0;
    const totalPrice = qtyPerPerson * data.members * price;
    return { qty: qtyPerPerson.toFixed(2), price: Math.round(totalPrice) };
  };

  const grandTotal = selectedProducts.reduce(
    (acc, row) => acc + calculateRow(row).price,
    0,
  );

  const totalKg = selectedProducts.reduce(
    (acc, row) => acc + Number(calculateRow(row).qty),
    0,
  );

  const [defaultGrams, setDefaultGrams] = useState(20);
  const [defaultDays, setDefaultDays] = useState(30);
  const [defaultMembers, setDefaultMembers] = useState(4);

  const applyDefaultsToAll = (grams: number, days: number, members: number) => {
    setPlannerData((prev) => {
      const next: Record<number, { grams: number; days: number; members: number }> = {};
      selectedProducts.forEach((p) => {
        if (p.productid) {
          next[p.productid] = { grams, days, members };
        }
      });
      return { ...prev, ...next };
    });
  };

  const displayedProducts = allProducts.filter((p) => {
    if (selectedCategory !== 0 && p.categoryid !== selectedCategory)
      return false;
    if (
      searchQuery &&
      !p.productname?.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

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

  return (
    <section
      ref={ref}
      id="calculator-section"
      className="relative overflow-hidden border-t border-stone-200 bg-[#FAF8F5] py-16 md:py-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Title */}
        <div className="mb-10 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
            {t.monthly_product || "Monthly Product"}{" "}
            {t.calculator || "Calculator"}
          </h2>
          <p className="mt-2 text-sm text-[var(--dark-grey)] max-w-xl mx-auto">
            {t.choose_required_products ||
              "Choose your required products, input the number of members, and generate an instant procurement estimate."}
          </p>
        </div>

        {/* Browser-Window Split Calculator (Reference Image 2 Style) */}
        <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-[0_24px_60px_rgba(18,48,45,0.12)]">
          {/* Window Chrome Bar */}
          <div className="flex items-center gap-4 border-b border-stone-200 bg-[#F3F4F6] px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
              <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
              <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
            </div>
            <div className="rounded-full border border-stone-200 bg-white px-4 py-1 text-[11px] font-medium text-stone-500">
              tradizions.in/monthly-planner
            </div>
          </div>

          {/* 2-Column Split Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 bg-[#F8FAFC] p-4 sm:p-6">
            {/* LEFT PANEL: Form & Product Checklist */}
            <div className="lg:col-span-7 flex flex-col rounded-xl border border-stone-200/80 bg-white p-6 sm:p-8">
              <h3 className="text-xl sm:text-2xl font-bold text-[#111827] mb-6">
                {t.select_products || "Your monthly nutrition plan"}
              </h3>

              {/* Category Select & Search */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    {t.categories || "Category"}
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(Number(e.target.value))}
                    className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#111827] focus:border-[var(--olive)] focus:outline-none"
                  >
                    <option value={0}>
                      {t.all_catalog || "All Catalog"} ({allProducts.length})
                    </option>
                    <option value={1}>
                      {t.nuts || "Nuts"} ({nutsProducts.length})
                    </option>
                    <option value={2}>
                      {t.millets || "Millets"} ({milletsProducts.length})
                    </option>
                    <option value={3}>
                      {t.spices || "Spices"} ({spicesProducts.length})
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    {t.search_inventory || "Search inventory"}
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder={t.search_inventory || "Search products..."}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-lg border border-stone-200 bg-white pl-10 pr-3.5 py-2.5 text-sm font-medium text-[#111827] placeholder:text-stone-400 focus:border-[var(--olive)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Family / Grams / Days Inputs */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    {t.grams_per_day || "Grams / Day"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={defaultGrams}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      setDefaultGrams(val);
                      applyDefaultsToAll(val, defaultDays, defaultMembers);
                    }}
                    className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-[#111827] focus:border-[var(--olive)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    {t.days || "Days / Month"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={defaultDays}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      setDefaultDays(val);
                      applyDefaultsToAll(defaultGrams, val, defaultMembers);
                    }}
                    className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-[#111827] focus:border-[var(--olive)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    {t.headcount || "Family Members"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={defaultMembers}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      setDefaultMembers(val);
                      applyDefaultsToAll(defaultGrams, defaultDays, val);
                    }}
                    className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-[#111827] focus:border-[var(--olive)] focus:outline-none"
                  />
                </div>
              </div>

              {/* Product Checklist */}
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-stone-700">
                  {t.curate_selection || "Select products to include"}
                </span>
                <span className="text-xs font-medium text-stone-400">
                  {displayedProducts.length} items
                </span>
              </div>

              {displayedProducts.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-200 bg-stone-50">
                  <Leaf className="w-8 h-8 text-stone-300 mb-2" />
                  <p className="text-xs font-medium text-stone-500">
                    {t.no_products_inventory || "No products found in inventory."}
                  </p>
                </div>
              ) : (
                <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1">
                  {displayedProducts.map((product) => {
                    const isSelected = !!selectedProducts.find(
                      (p) => p.productid === product.productid,
                    );
                    const price = product.sellingprice || product.price || 0;
                    const rowData = plannerData[product.productid!];

                    return (
                      <div
                        key={product.productid}
                        className={`rounded-lg border p-3 transition-colors ${isSelected
                          ? "border-[var(--olive)] bg-[#F4FAF6]"
                          : "border-stone-200/80 bg-white hover:border-stone-300"
                          }`}
                      >
                        <div
                          onClick={() => {
                            if (isSelected) {
                              handleRemoveItem(product.productid!);
                            } else {
                              setSelectedProducts((prev) => [...prev, product]);
                              setPlannerData((prev) => ({
                                ...prev,
                                [product.productid!]: {
                                  grams: defaultGrams,
                                  days: defaultDays,
                                  members: defaultMembers,
                                },
                              }));
                            }
                          }}
                          className="flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${isSelected
                                ? "border-[var(--olive-dark)] bg-[var(--olive-dark)] text-white"
                                : "border-stone-300 bg-white"
                                }`}
                            >
                              {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                            <img
                              src={`${IMAGE_URL ?? ""}${product.productimage ?? ""}`}
                              alt={product.productname ?? "product"}
                              className="h-9 w-9 shrink-0 rounded-md bg-stone-50 object-contain p-1 border border-stone-100"
                            />
                            <span className="truncate text-sm font-medium text-[#111827]">
                              {product.productname}
                            </span>
                          </div>
                          <span className="shrink-0 text-xs font-bold text-[var(--olive-dark)] tabular-nums">
                            ₹{price}/kg
                          </span>
                        </div>

                        {isSelected && rowData && (
                          <div className="mt-3 pt-2.5 border-t border-stone-200/70 grid grid-cols-3 gap-2">
                            <label className="flex items-center gap-1.5 text-[11px] text-stone-600">
                              <span>g:</span>
                              <input
                                type="number"
                                min={1}
                                value={rowData.grams}
                                onChange={(e) =>
                                  setPlannerData((prev) => ({
                                    ...prev,
                                    [product.productid!]: {
                                      ...rowData,
                                      grams: Math.max(1, Number(e.target.value) || 1),
                                    },
                                  }))
                                }
                                className="w-full rounded border border-stone-200 bg-white px-2 py-1 text-xs font-semibold text-[#111827]"
                              />
                            </label>
                            <label className="flex items-center gap-1.5 text-[11px] text-stone-600">
                              <span>days:</span>
                              <input
                                type="number"
                                min={1}
                                value={rowData.days}
                                onChange={(e) =>
                                  setPlannerData((prev) => ({
                                    ...prev,
                                    [product.productid!]: {
                                      ...rowData,
                                      days: Math.max(1, Number(e.target.value) || 1),
                                    },
                                  }))
                                }
                                className="w-full rounded border border-stone-200 bg-white px-2 py-1 text-xs font-semibold text-[#111827]"
                              />
                            </label>
                            <label className="flex items-center gap-1.5 text-[11px] text-stone-600">
                              <span>ppl:</span>
                              <input
                                type="number"
                                min={1}
                                value={rowData.members}
                                onChange={(e) =>
                                  setPlannerData((prev) => ({
                                    ...prev,
                                    [product.productid!]: {
                                      ...rowData,
                                      members: Math.max(1, Number(e.target.value) || 1),
                                    },
                                  }))
                                }
                                className="w-full rounded border border-stone-200 bg-white px-2 py-1 text-xs font-semibold text-[#111827]"
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT PANEL: Dark Olive Estimate Summary (Reference Image 2 Style) */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-xl bg-[var(--olive-dark)] p-6 sm:p-8 text-white">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  {t.estimate_generation || "Your monthly estimate"}
                </h3>
                <p className="mt-1 text-xs font-medium text-white/75">
                  {selectedProducts.length} {t.items_selected || "products selected"}
                </p>

                <div className="mt-6 space-y-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-400">
                      {t.estimated_total || "MONTHLY ESTIMATE"}
                    </p>
                    <p className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
                      ₹{grandTotal.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-400">
                      {t.total_kg || "TOTAL MONTHLY QUANTITY"}
                    </p>
                    <p className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums">
                      {totalKg.toFixed(2)} Kg
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-400">
                      ESTIMATED ANNUAL (12 MONTHS)
                    </p>
                    <p className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-white/95 tabular-nums">
                      ₹{(grandTotal * 12).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                {/* Selected Items Breakdown */}
                <div className="mt-6 border-t border-white/15 pt-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/85">
                      Selected Breakdown
                    </span>
                    {selectedProducts.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearAll}
                        className="text-[11px] font-semibold text-emerald-300 hover:text-white transition-colors cursor-pointer"
                      >
                        {t.clear_estimate || "Clear all"}
                      </button>
                    )}
                  </div>

                  {selectedProducts.length === 0 ? (
                    <p className="text-xs text-white/65 leading-relaxed">
                      {t.inventory_empty ||
                        "Select products on the left to calculate quantities and cost."}
                    </p>
                  ) : (
                    <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                      {selectedProducts.map((p) => {
                        const { qty, price } = calculateRow(p);
                        return (
                          <div
                            key={p.productid}
                            className="flex items-center justify-between gap-2 text-xs text-white/90"
                          >
                            <span className="truncate flex-1">{p.productname}</span>
                            <span className="text-white/65 shrink-0 tabular-nums">
                              {qty} Kg
                            </span>
                            <span className="font-bold shrink-0 tabular-nums">
                              ₹{price.toLocaleString("en-IN")}
                            </span>
                            <button
                              type="button"
                              aria-label="Remove item"
                              onClick={() => handleRemoveItem(p.productid!)}
                              className="text-white/50 hover:text-red-300 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Action CTA */}
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() =>
                    handleActionWithLogin(async () => {
                      setIsBuying(true);
                      try {
                        const payload = {
                          products: selectedProducts.map((p) => {
                            const d = plannerData[p.productid!];
                            return {
                              bid: p.bid || 2,
                              productid: p.productid,
                              gramsperday: d.grams,
                              dayspermonth: d.days,
                              familymembers: d.members,
                            };
                          }),
                        };
                        const response = await API.post(
                          API_ROUTES.ADDCALCULATORCART,
                          payload,
                        );
                        if (response.status === 200) {
                          router.push("/monthly-cart");
                        } else {
                          alert("Failed to add to monthly cart.");
                        }
                      } catch (err: any) {
                        console.error("Error adding to monthly cart", err);
                        alert(
                          err?.response?.data?.message ||
                          "An error occurred while adding to monthly cart.",
                        );
                      } finally {
                        setIsBuying(false);
                      }
                    })
                  }
                  disabled={selectedProducts.length === 0 || isBuying}
                  className="w-full rounded-lg bg-white px-6 py-3.5 text-sm font-bold text-[var(--olive-dark)] shadow-sm transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isBuying ? (
                    <div className="w-4 h-4 border-2 border-[var(--olive-dark)] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{t.proceed_to_cart || "Proceed to Cart"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SubscriptionPlans({ t }: { t: any }) {
  const { ref, isVisible } = useInView();
  const plans = [
    {
      name: "Heritage Basic",
      price: "1,499",
      desc: "Perfect for small families starting their wellness journey.",
      features: [
        "Monthly Millet Box (2kg)",
        "Essential Nut Pack (500g)",
        "Standard Eco-Packaging",
        "Community Access",
      ],
      excluded: [
        "Nutritionist Advice",
        "Priority Shipping",
        "Sacred Pooja Kit",
      ],
      color: "bg-stone-800",
      accent: "text-[var(--foreground)]",
      border: "border-stone-100",
    },
    {
      name: "Wellness Standard",
      price: "2,999",
      desc: "Our most loved plan for balanced daily nutrition.",
      features: [
        "Monthly Millet Box (5kg)",
        "Premium Nut Pack (1kg)",
        "Handcrafted Jute Packaging",
        "Nutritionist Advice",
        "Priority Shipping",
      ],
      excluded: ["Sacred Pooja Kit", "Recipe eBooks"],
      color: "bg-[var(--olive)]",
      accent: "text-[var(--olive)]",
      featured: true,
      border: "border-[var(--olive)]/20",
    },
    {
      name: "Royal Premium",
      price: "4,999",
      desc: "The ultimate tradition-to-wellness experience.",
      features: [
        "Bulk Millet Supply (10kg)",
        "Luxury Nut & Berry Box",
        "Sacred Pooja Kit (Monthly)",
        "Premium Recipe eBooks",
        "Dedicated Wellness Concierge",
        "VIP Event Access",
      ],
      excluded: [],
      color: "bg-[var(--orange)]",
      accent: "text-[var(--orange)]",
      border: "border-[var(--orange)]/20",
    },
  ];

  return (
    <section
      ref={ref}
      className="py-16 bg-[var(--site-bg)] relative overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <div
          className={`text-center mb-12 space-y-3 transition-all duration-500 opacity-100 translate-y-0`}
        >
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917] text-center">
            {t.subscription}
          </h2>
          <p className="text-[var(--dark-grey)] text-sm max-w-md mx-auto font-medium">
            {t.subscription_desc}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`group relative bg-white rounded-none p-8 border transition-all duration-500 opacity-100 translate-y-0 ${plan.border} ${(plan as any).featured ? "border-[var(--olive-dark)] shadow-md scale-[1.02] z-10" : "border-gray-200 hover:border-[var(--orange)] hover:shadow-sm"}`}
              style={{ transitionDelay: `${idx * 150}ms` }}
            >
              {(plan as any).featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-none bg-[var(--olive-dark)] text-white text-[9px] font-bold tracking-[0.2em] uppercase shadow-sm z-20 whitespace-nowrap">
                  Most Popular
                </div>
              )}
              <div className="relative h-full flex flex-col">
                <div className="pb-6 space-y-4 border-b border-gray-100 mb-6 text-center">
                  <h3
                    className={`text-[11px] font-bold tracking-[0.2em] uppercase ${plan.accent}`}
                  >
                    {plan.name}
                  </h3>
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-[12px] font-bold text-[var(--dark-grey)]">
                      ₹
                    </span>
                    <span className="text-4xl font-black text-[var(--foreground)] tracking-tighter">
                      {plan.price}
                    </span>
                    <span className="text-[10px] font-bold text-[var(--dark-grey)] uppercase tracking-widest ml-1">
                      / mo
                    </span>
                  </div>
                  <p className="text-xs text-[var(--dark-grey)] font-medium leading-relaxed line-clamp-2 h-10">
                    {plan.desc}
                  </p>
                </div>
                <div className="flex-1 space-y-6">
                  <ul className="space-y-4">
                    {plan.features.map((feature, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-center gap-3 text-[11px] font-bold text-[var(--dark-grey)]"
                      >
                        <div
                          className={`flex-shrink-0 w-5 h-5 rounded-md ${plan.accent} bg-stone-50 flex items-center justify-center border border-current/5`}
                        >
                          <Check className="w-3 h-3" />
                        </div>
                        {feature}
                      </li>
                    ))}
                    {plan.excluded?.map((feature, fIdx) => (
                      <li
                        key={"ex" + fIdx}
                        className="flex items-center gap-3 text-[11px] font-bold text-gray-300 line-through opacity-50"
                      >
                        <div className="flex-shrink-0 w-5 h-5 rounded-md bg-stone-50 flex items-center justify-center text-red-200 border border-gray-50">
                          <span className="text-[8px] font-black">✕</span>
                        </div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-8">
                  <button className="w-full py-4 bg-[var(--olive-dark)] text-white font-bold text-[11px] uppercase tracking-[0.2em] shadow-sm hover:bg-[var(--orange-dark)] transition-colors cursor-pointer">
                    {t.subscribe}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
// -----------------------------------  NEW ARRIVALS SECTION (Shop Style)

function NewArrivalsSection({ t, products }: { t: any; products?: any[] }) {
  const { ref, isVisible } = useInView();
  const [favouriteProductIds, setFavouriteProductIds] = useState<number[]>([]);
  const [addingToCartId, setAddingToCartId] = useState<number | null>(null);

  const fetchFavourites = async () => {
    if (localStorage.getItem("isLoggedIn") === "true") {
      try {
        const response = await API.post(API_ROUTES.GETFAVOURITE);
        if (response.status === 200) {
          const list = response.data?.data || [];
          setFavouriteProductIds(list.map((fav: any) => fav.productid));
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setFavouriteProductIds([]);
    }
  };

  useEffect(() => {
    fetchFavourites();
    window.addEventListener("favoritesUpdated", fetchFavourites);
    window.addEventListener("loginSuccess", fetchFavourites);
    return () => {
      window.removeEventListener("favoritesUpdated", fetchFavourites);
      window.removeEventListener("loginSuccess", fetchFavourites);
    };
  }, []);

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

  const displayProducts = products && products.length > 0 ? products : [];

  return (
    <section ref={ref} className="py-16 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div
          className={`flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6 transition-all duration-500 opacity-100 translate-y-0`}
        >
          <div className="space-y-3 text-left">
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
              {t.new_arrivals}
            </h2>
            <p className="text-[var(--dark-grey)] text-sm max-w-md font-medium">
              {t.new_arrivals_desc}
            </p>
          </div>
          <Link
            href="/new-arrivals"
            className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase text-[var(--olive)] relative"
          >
            <span className="relative">
              {t.explore_all}

              {/* Animated underline */}
              <span className="absolute left-0 -bottom-1 w-0 h-[1.5px] bg-[var(--olive)] transition-all duration-300 group-hover:w-full"></span>
            </span>

            <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 text-[var(--olive)]" />
          </Link>
        </div>

        {displayProducts.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <Leaf className="w-8 h-8 text-gray-300 mb-3" />
            <p className="text-[var(--dark-grey)] font-medium text-sm">
              No products found.
            </p>
          </div>
        ) : (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-2 md:gap-6 pb-8 -mx-6 px-6 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {displayProducts.map((product, idx) => (
              <div
                key={
                  product.productid !== undefined
                    ? product.productid
                    : product.id
                }
                className="w-[60vw] sm:w-[calc(50%-0.25rem)] md:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] snap-start flex-shrink-0"
              >
                <ProductCard
                  product={product}
                  isVisible={isVisible}
                  delay={idx * 150}
                />
              </div>
            ))}
            {/* View All Card */}
            {displayProducts.length > 10 && (
              <div className="w-[60vw] sm:w-[calc(50%-0.25rem)] md:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] snap-start flex-shrink-0 flex">
                <Link
                  href="/new-arrivals"
                  className="flex-1 group relative bg-white border border-[var(--olive)]/30 rounded-2xl overflow-hidden flex flex-col items-center justify-center transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.08)] hover:border-[var(--olive)]/50 min-h-[350px]"
                >
                  <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4 group-hover:bg-[var(--olive)] transition-colors duration-300 shadow-sm group-hover:shadow-md">
                    <ArrowRight className="w-6 h-6 text-[var(--dark-grey)] group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--foreground)] group-hover:text-[var(--olive)] transition-colors">
                    View all
                  </h3>
                  <p className="text-xs text-[var(--dark-grey)] mt-2 font-medium">
                    Explore new arrivals
                  </p>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function CertificationsSection({ t }: { t: any }) {
  const certs = [
    {
      id: "fssai",
      title: "FSSAI CERTIFIED",
      desc: "Lic No. 22426189000450",
      icon: (
        <img
          src="https://upload.wikimedia.org/wikipedia/en/thumb/e/e2/FSSAI_logo.png/250px-FSSAI_logo.png"
          alt="Fssai"
          className="object-contain w-full h-full"
        />
      ),
    },
    {
      id: "udyam",
      title: "UDYAM REGISTERED",
      desc: "UDYAM-TN-20-0244563",
      icon: (
        <img
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvgDZjcJqhXh0OupnW63EpQExEgKU9WtkSRHfi6dSmNg&s=10"
          alt="UDYAM"
          className="object-contain w-full h-full mix-blend-multiply"
        />
      ),
    },
    {
      id: "organic",
      title: "ORGANIC CERTIFIED",
      desc: "100% Organic USDA",
      icon: (
        <img
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1ifz3iX9oeiQcRzLs682dy3pu5qc1Z19ung&s"
          alt="ORGANIC"
          className="object-contain w-full h-full mix-blend-multiply"
        />
      ),
    },
    {
      id: "temple",
      title: "TEMPLE PURITY",
      desc: "Sacred Preparation",
      icon: (
        <img
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXeNOEa13cQBn9f-8AGTanzzu5f4LhWC2eUQ&s"
          alt="TEMPLE"
          className="object-contain w-full h-full mix-blend-multiply"
        />
      ),
    },
    {
      id: "lab",
      title: "LAB TESTED",
      desc: "Purity & Quality Verified",
      icon: (
        <img
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQr8HSqIlEzBDL1dun3R9_0CHjfSqP9dK0Ncg&s"
          alt="LAB"
          className="object-contain w-full h-full mix-blend-multiply"
        />
      ),
    },
    {
      id: "reports",
      title: "LAB REPORTS",
      desc: "Download PDFs",
      icon: (
        <img
          src="https://cdn-icons-png.flaticon.com/256/4726/4726010.png"
          alt="PDF"
          className="object-contain w-full h-full opacity-80"
        />
      ),
      clickable: true,
    },
  ];

  return (
    <section className="py-24 bg-[#FAF8F5] relative overflow-hidden">
      {/* Abstract Background Elements */}
      <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-[var(--olive)]/10 to-transparent" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917] text-center">
            {t.trusted || "Trusted"} {t.certifications || "Certifications"}
          </h2>
          <p className="text-sm text-[var(--dark-grey)] font-medium max-w-xl mx-auto leading-relaxed">
            {t.certifications_desc ||
              "Every grain and product is backed by absolute standards, natural processes, and government-approved accreditations."}
          </p>
        </div>

        {/* Unified Premium Container */}
        <div className="bg-white rounded-[32px] p-8 md:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.04)] border border-stone-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--olive)]/5 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[var(--orange)]/5 rounded-full blur-[80px] pointer-events-none" />

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-y-12 gap-x-6 relative z-10 lg:divide-x divide-stone-100/50">
            {certs.map((cert) => {
              const Content = (
                <div className="flex flex-col items-center text-center group cursor-pointer px-2">
                  <div className="w-16 h-16 md:w-20 md:h-20 mb-5 relative flex items-center justify-center">
                    {/* Subtle glow behind icon */}
                    <div className="absolute inset-0 bg-[var(--olive)]/0 group-hover:bg-[var(--olive)]/10 rounded-full transition-colors duration-500 blur-xl" />
                    <div className="relative w-full h-full opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 drop-shadow-sm">
                      {cert.icon}
                    </div>
                  </div>
                  <h4 className="text-[10px] md:text-[11px] font-bold text-[var(--foreground)] tracking-[0.2em] uppercase leading-snug group-hover:text-[var(--olive-dark)] transition-colors mb-1">
                    {cert.title}
                  </h4>
                  <p className="text-[9px] md:text-[10px] font-semibold text-[var(--dark-grey)] uppercase tracking-widest">
                    {cert.desc}
                  </p>
                </div>
              );

              if (cert.clickable) {
                return (
                  <Link key={cert.id} href="/shop" className="block h-full">
                    {Content}
                  </Link>
                );
              }

              return (
                <div key={cert.id} className="h-full">
                  {Content}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function VideoTestimonialsSection() {
  const videoReviews = [
    {
      name: "Sravani",
      duration: "0:45",
      cover:
        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=400",
    },
    {
      name: "Karthik",
      duration: "0:58",
      cover:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400",
    },
    {
      name: "Deepika",
      duration: "0:50",
      cover:
        "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=400",
    },
  ];

  return (
    <section className="py-24 bg-white relative overflow-hidden border-t border-stone-100">
      <div className="absolute top-0 right-0 w-1/3 h-full bg-[#FAF8F5] rounded-l-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917] text-center">
            Video Testimonials
          </h2>
          <p className="text-sm text-[var(--dark-grey)] font-medium max-w-xl mx-auto leading-relaxed">
            Hear directly from our community about their experiences and
            journeys with our products.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 md:gap-10">
          {videoReviews.map((video, idx) => (
            <div
              key={idx}
              className="group relative aspect-[4/5] rounded-[32px] overflow-hidden shadow-sm hover:shadow-[0_20px_50px_rgba(0,0,0,0.15)] transition-all duration-700 cursor-pointer"
            >
              <img
                src={video.cover}
                alt={video.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1500ms] group-hover:scale-110 filter brightness-95"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent transition-all duration-500 z-10" />

              {/* Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <div className="relative group-hover:scale-110 transition-transform duration-500">
                  <div className="absolute -inset-4 bg-[var(--orange)]/30 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse" />
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 transition-all duration-500 shadow-xl group-hover:bg-[var(--orange)] group-hover:border-transparent">
                    <svg
                      className="w-6 h-6 fill-current ml-1"
                      viewBox="0 0 24 24"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Content Overlay */}
              <div className="absolute bottom-8 left-8 right-8 flex items-end justify-between text-white z-20">
                <div className="space-y-1">
                  <span className="text-[14px] font-black tracking-widest uppercase leading-none block group-hover:text-[var(--orange)] transition-colors">
                    {video.name}
                  </span>
                  <p className="text-[10px] text-white/80 font-medium tracking-wide">
                    Verified Customer
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/20 text-[10px] font-bold tracking-widest text-white">
                  {video.duration}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SustainabilityAndPackagingSection({ t }: { t: any }) {
  const pillars = [
    {
      title: t.secure_payments || "Secure Payments",
      subtitle: t.trust_shield || "Trust Shield",
      desc:
        t.secure_payments_desc ||
        "Shop with complete peace of mind. We encrypt and safeguard every transaction with industry-standard 256-bit SSL technology.",
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR7dF5Nw5vpBW8gqDSjtXyCr3vMzWn5slCTlg&s",
      imageClass: "object-contain p-1.5 bg-white",
    },
    {
      title: t.sustainability || "Sustainability",
      subtitle: t.eco_stewardship || "Eco Stewardship",
      desc:
        t.sustainability_desc ||
        "Caring for the planet and future generations is embedded in our DNA. We focus on low carbon outputs and support organic farming loops.",
      image: "data:image/jpeg;base64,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",
      imageClass: "object-cover",
    },
    {
      title: t.plastic_free_packaging || "Plastic-Free Packaging",
      subtitle: t.earth_safe || "Earth Safe",
      desc:
        t.plastic_free_desc ||
        "Our pledge is zero plastic. We pack exclusively in biodegradable cardboard, jute, and paper, so our shipments leave no toxic footprint.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRixOlk9Uv34pdV_2DEzqRfbDfCKXIWU-TAG_nHk5uU4bVgt4jE7o6upOTo&s=10",
      imageClass: "object-cover",
    },
  ];

  return (
    <section className="py-14 md:py-16 bg-[#F7F8FA] border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
            Purity &amp; Planet
          </h2>
          <p className="mt-2 text-sm text-[var(--dark-grey)] font-medium max-w-xl mx-auto">
            We believe in creating products that are as good for the earth as
            they are for you.
          </p>
        </div>

        {/* 3 Clean Horizontal-Image Cards Using Existing Project Images */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {pillars.map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-4 rounded-xl border border-stone-200/70 bg-white p-6 shadow-[0_2px_12px_rgba(17,24,39,0.04)] transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(17,24,39,0.08)]"
            >
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-stone-200 bg-[#FAF8F5]">
                <img
                  src={item.image}
                  alt={item.title}
                  className={`h-full w-full ${item.imageClass}`}
                />
              </div>

              <div className="min-w-0 text-left">
                <h3 className="text-base font-bold leading-snug text-[#111827]">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-stone-400">
                  {item.subtitle}
                </p>
                <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[#4B5563]">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
