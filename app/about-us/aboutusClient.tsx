"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  Droplets,
  CheckCircle2,
  HeartHandshake,
  Award,
  Users,
  ShieldCheck,
  Star,
  Eye,
} from "lucide-react";
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";
import { API } from "@/service/api_service";
import { API_ROUTES } from "@/routes/api_routes";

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

export default function AboutUsPage() {
  const [loaded, setLoaded] = useState(false);
  const [selectedLang, setSelectedLang] = useState("EN");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [review, setReview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // New Tabs and Video Upload States
  const [activeTab, setActiveTab] = useState<"text" | "video">("text");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoEmail, setVideoEmail] = useState("");
  const [videoDesc, setVideoDesc] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isVideoSubmitting, setIsVideoSubmitting] = useState(false);
  const [isVideoSubmitted, setIsVideoSubmitted] = useState(false);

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

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      alert("Please select a rating before submitting.");
      return;
    }
    handleActionWithLogin(async () => {
      setIsSubmitting(true);
      try {
        const response = await API.post(API_ROUTES.ADDAPPREVIEW, {
          username: name,
          email,
          rating,
          review,
        });
        if (response.status === 200) {
          setIsSubmitted(true);
          setName("");
          setEmail("");
          setReview("");
          setRating(0);
        } else {
          alert("Failed to submit feedback. Please try again.");
        }
      } catch (err: any) {
        console.error("Error submitting app review:", err);
        alert(
          err?.response?.data?.message ||
          "An error occurred while submitting feedback.",
        );
      } finally {
        setIsSubmitting(false);
      }
    });
  };

  const handleSubmitVideoReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile) {
      alert("Please upload a video file.");
      return;
    }
    if (videoFile.size > 10 * 1024 * 1024) {
      alert(
        "Video file size exceeds the 10MB limit. Please upload a smaller video.",
      );
      return;
    }
    handleActionWithLogin(async () => {
      setIsVideoSubmitting(true);
      try {
        // Simulate video upload
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setIsVideoSubmitted(true);
        setVideoTitle("");
        setVideoEmail("");
        setVideoDesc("");
        setVideoFile(null);
      } catch (err: any) {
        console.error("Error submitting video review:", err);
        alert("An error occurred while uploading video.");
      } finally {
        setIsVideoSubmitting(false);
      }
    });
  };

  useEffect(() => {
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

  const heroRef = useInView();
  const storyRef = useInView();
  const valuesRef = useInView();
  const missionRef = useInView();
  const offerRef = useInView();

  const promises = [
    {
      icon: ShieldCheck,
      title: "Quality First",
      desc: "Sourced from trusted farmers and suppliers.",
      color: "emerald",
    },
    {
      icon: Droplets,
      title: "Freshness Guaranteed",
      desc: "Packed to retain natural taste and nutrition.",
      color: "amber",
    },
    {
      icon: Award,
      title: "Tradition & Purity",
      desc: "Authentic products you can trust.",
      color: "olive",
    },
    {
      icon: Users,
      title: "Customer First",
      desc: "Your satisfaction is our priority.",
      color: "emerald",
    },
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[var(--foreground)] overflow-x-hidden">
      {/* ── HERO SECTION ── */}
      <section
        ref={heroRef.ref}
        className="relative py-14 sm:py-20 overflow-hidden bg-gradient-to-b from-[#F5EFE4] via-[#FAF8F5] to-white border-b border-stone-200/80"
      >
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[var(--orange)]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[var(--olive)]/10 blur-3xl" />

        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-[var(--olive-dark)] border border-[var(--olive)]/20 text-[11px] font-bold tracking-[0.22em] uppercase mb-6 shadow-2xs transition-all duration-700 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          >
            <Leaf className="w-3.5 h-3.5 text-[var(--orange)]" />
            <span>{t.about_us.heritage}</span>
          </div>

          <h1
            className={`text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917] mb-5 transition-all duration-700 delay-150 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          >
            {t.about_us.welcome}{" "}
            <span className="text-[var(--olive)]">{t.about_us.brand}</span>
          </h1>

          <p
            className={`text-sm sm:text-base text-stone-600 leading-relaxed max-w-2xl mx-auto transition-all duration-700 delay-300 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          >
            <span className="font-semibold text-[#1B1917]">
              {t.about_us.brand.replace(".", "")}
            </span>{" "}
            &ndash; {t.about_us.tagline1}
          </p>

          <p
            className={`text-xs sm:text-sm text-stone-500 leading-relaxed max-w-2xl mx-auto mt-3 transition-all duration-700 delay-300 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          >
            {t.about_us.tagline2}
          </p>

          <div
            className={`mt-8 flex flex-wrap items-center justify-center gap-3.5 transition-all duration-700 delay-500 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          >
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--olive-dark)] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[var(--orange)] transition-colors"
            >
              <span>{t.shop || "Explore Shop"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/gifts"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white border border-stone-300 px-7 py-3 text-xs font-bold uppercase tracking-wider text-[#1B1917] hover:border-[var(--olive)] hover:text-[var(--olive-dark)] transition-colors"
            >
              <span>{t.gifting || "Explore Gifts"}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── OUR STORY ── */}
      <section ref={storyRef.ref} className="py-16 md:py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-16">
            <div
              className={`lg:col-span-6 relative transition-all duration-700 ${storyRef.isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}
            >
              <div className="relative aspect-[4/3] sm:aspect-[5/4] rounded-2xl overflow-hidden shadow-[0_18px_48px_rgba(18,48,45,0.1)] border border-stone-200/90 bg-stone-100">
                <img
                  src="https://www.chenabgourmet.com/wp-content/uploads/2025/04/Millets-Grain-that-heals-the-land-1024x576.jpg"
                  alt="Our agricultural roots"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#12302D]/80 via-transparent to-transparent" />

                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-white">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1">
                      <span className="w-6 h-[2px] bg-[var(--orange)]" />
                      <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[var(--cream)]/85">
                        {t.about_us.heritage}
                      </p>
                    </div>
                    <p className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                      Est. 2024
                    </p>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 rounded-xl bg-white/95 backdrop-blur-sm px-4 py-2.5 text-[#1B1917] shadow-md">
                    <CheckCircle2 className="w-4 h-4 text-[var(--olive)] shrink-0" />
                    <span className="text-[11px] font-bold">
                      {t.about_us.org_cert.split(" ")[0]} • 100+ Families
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div
              className={`lg:col-span-6 space-y-6 transition-all duration-700 delay-200 ${storyRef.isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2.5 text-[11px] font-bold text-[var(--olive)] tracking-[0.22em] uppercase">
                  <span className="w-6 h-[2px] bg-[var(--orange)]" />
                  <span>{t.about_us.story_title}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-medium text-[#1B1917] leading-[1.15] tracking-tight">
                  {t.about_us.story_heading.split(",")[0]},{" "}
                  <span className="text-[var(--olive)]">
                    {t.about_us.story_heading.split(",")[1]}
                  </span>
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-[15px] text-stone-600 leading-relaxed">
                <p>{t.about_us.story_desc1}</p>
                <p>{t.about_us.story_desc2}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-stone-200/90 bg-[#FAF8F5] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--orange)] mb-1">
                    Purity Standard
                  </p>
                  <p className="text-sm font-bold text-[#1B1917]">
                    {t.about_us.org_cert}
                  </p>
                </div>
                <div className="rounded-xl border border-stone-200/90 bg-[#FAF8F5] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--olive)] mb-1">
                    Community
                  </p>
                  <p className="text-sm font-bold text-[#1B1917]">
                    100+ Happy Households
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── THE MISSION & VISION CARD ── */}
      <section className="py-16 md:py-24 bg-[#FAF8F5] relative overflow-hidden border-y border-stone-200/80">
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--olive)] mb-3">
              <span className="w-5 h-[2px] bg-[var(--orange)]" />
              <span>Purpose &amp; Direction</span>
              <span className="w-5 h-[2px] bg-[var(--orange)]" />
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
              Rooted in Values
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {/* Mission Card */}
            <div className="group relative bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden transition-all duration-300 hover:border-[var(--olive)] hover:shadow-lg flex flex-col">
              <div className="h-1.5 w-full bg-[var(--orange)]" />
              <div className="p-8 sm:p-10 md:p-12 text-center flex-1 flex flex-col items-center justify-between">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-[var(--olive)]/10 border border-[var(--olive)]/15 text-[var(--olive-dark)] rounded-xl mb-6 transition-transform duration-300 group-hover:scale-105">
                  <HeartHandshake className="w-7 h-7" />
                </div>

                <p className="text-base sm:text-lg md:text-xl font-medium text-[#1B1917] leading-relaxed italic mb-8">
                  &ldquo;
                  {t.about_us.mission_quote ||
                    "To bring together tradition, health, and convenience by delivering high-quality essentials that enrich everyday living."}
                  &rdquo;
                </p>

                <div className="pt-4 border-t border-stone-100 w-full">
                  <p className="text-[11px] font-bold tracking-[0.26em] uppercase text-[var(--olive)]">
                    {t.about_us.mission_title || "The Tradizions Mission"}
                  </p>
                </div>
              </div>
            </div>

            {/* Vision Card */}
            <div className="group relative bg-[var(--olive-dark)] rounded-2xl border border-[var(--olive-dark)] shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl flex flex-col">
              <div className="h-1.5 w-full bg-[var(--orange)]" />
              <div className="p-8 sm:p-10 md:p-12 text-center flex-1 flex flex-col items-center justify-between">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-white/10 border border-white/15 text-[var(--orange)] rounded-xl mb-6 transition-transform duration-300 group-hover:scale-105">
                  <Eye className="w-7 h-7" />
                </div>

                <p className="text-base sm:text-lg md:text-xl font-medium text-white leading-relaxed italic mb-8">
                  &ldquo;
                  {t.about_us.vision_quote ||
                    "To become the global standard for pure, traditional wellness, uniting modern lifestyles with timeless, organic nourishment."}
                  &rdquo;
                </p>

                <div className="pt-4 border-t border-white/15 w-full">
                  <p className="text-[11px] font-bold tracking-[0.26em] uppercase text-[var(--orange)]">
                    {t.about_us.vision_title || "The Tradizions Vision"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── OUR PROMISE ── */}
      <section ref={valuesRef.ref} className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14 space-y-3">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold text-[var(--olive)] tracking-[0.22em] uppercase">
              <span className="w-5 h-[2px] bg-[var(--orange)]" />
              <span>{t.about_us.promise_title}</span>
              <span className="w-5 h-[2px] bg-[var(--orange)]" />
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
              {t.about_us.promise_heading.split(" ")[0]}{" "}
              {t.about_us.promise_heading.split(" ")[1]}{" "}
              <span className="text-[var(--olive)]">
                {t.about_us.promise_heading.split(" ").slice(2).join(" ")}
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {promises.map((v, i) => (
              <div
                key={i}
                className={`group bg-[#FAF8F5] hover:bg-white p-7 rounded-2xl border border-stone-200/90 hover:border-[var(--olive)] hover:shadow-lg flex flex-col justify-between transition-all duration-300 ${valuesRef.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 120}ms` }}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white border border-stone-200 text-[var(--olive-dark)] group-hover:bg-[var(--olive-dark)] group-hover:text-white transition-colors">
                      <v.icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold tracking-[0.2em] text-[var(--orange)] tabular-nums">
                      0{i + 1}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-[#1B1917] mb-2 group-hover:text-[var(--olive-dark)] transition-colors">
                    {t.about_us.promises?.[i]?.title || v.title}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-stone-600 leading-relaxed">
                    {t.about_us.promises?.[i]?.desc || v.desc}
                  </p>
                </div>

                <div className="mt-6 h-[2px] w-8 bg-[var(--orange)]/60 transition-all duration-300 group-hover:w-full group-hover:bg-[var(--orange)]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WEBSITE RATING & REVIEWS FORM ── */}
      <section
        ref={offerRef.ref}
        className="py-16 md:py-24 bg-[#FAF8F5] relative overflow-hidden border-t border-stone-200/80"
      >
        <div className="max-w-3xl mx-auto px-6 relative z-10">
          <div className="text-center mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--olive-dark)] bg-white border border-stone-200 px-4 py-1.5 rounded-full shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--orange)]" />
              {t.about_us.feedback_badge || "We Value Your Feedback"}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1B1917]">
              {t.about_us.rate_your || "Rate Your"}{" "}
              <span className="text-[var(--olive)]">
                {t.about_us.experience || "Experience"}
              </span>
            </h2>
            <p className="text-stone-600 text-sm max-w-xl mx-auto leading-relaxed">
              {t.about_us.feedback_desc ||
                "Your feedback helps us improve and deliver the best possible traditional wellness experience."}
            </p>
          </div>

          <div
            className={`bg-white rounded-2xl shadow-[0_18px_48px_rgba(18,48,45,0.08)] border border-stone-200/90 overflow-hidden transition-all duration-700 ${offerRef.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
          >
            <div className="h-1.5 w-full bg-[var(--orange)]" />
            <div className="p-6 sm:p-10 md:p-12">
              {isSubmitted ? (
                <div className="flex flex-col items-center justify-center py-8 text-center animate-fade-in">
                  <div className="w-16 h-16 bg-emerald-50 text-[var(--olive)] rounded-2xl flex items-center justify-center mb-5 border border-emerald-100 shadow-xs">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-[#1B1917] mb-2 tracking-tight">
                    Feedback Submitted Successfully!
                  </h3>
                  <p className="text-sm text-stone-500 max-w-sm mb-7 leading-relaxed">
                    Thank you for sharing your experience. Your review helps us
                    continue to improve our traditional wellness portal!
                  </p>
                  <button
                    onClick={() => setIsSubmitted(false)}
                    className="px-7 py-3 rounded-full bg-[var(--olive-dark)] text-white text-xs font-bold tracking-[0.16em] uppercase hover:bg-[var(--orange)] transition-all shadow-sm cursor-pointer"
                  >
                    Write Another Review
                  </button>
                </div>
              ) : (
                <form
                  className="space-y-6 animate-fade-in"
                  onSubmit={handleSubmitReview}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Name */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block">
                        {t.about_us.your_name || "Your Name"}
                      </label>
                      <input
                        type="text"
                        placeholder={
                          t.about_us.enter_name || "Enter your full name"
                        }
                        className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-200 focus:bg-white focus:border-[var(--olive)] outline-none transition-all text-sm font-medium text-stone-900 placeholder:text-stone-400"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    {/* Email */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block">
                        {t.about_us.email_address || "Email Address"}
                      </label>
                      <input
                        type="email"
                        placeholder={t.about_us.enter_email || "Enter your email"}
                        className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-200 focus:bg-white focus:border-[var(--olive)] outline-none transition-all text-sm font-medium text-stone-900 placeholder:text-stone-400"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {/* Rating Star */}
                  <div className="space-y-2.5">
                    <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block">
                      {t.about_us.overall_rating || "Overall Rating"}
                    </label>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-xl bg-[#FAF8F5] border border-stone-200">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                            className="p-1.5 rounded-lg transition-all hover:bg-white cursor-pointer"
                          >
                            <Star
                              className={`w-7 h-7 transition-all duration-200 ${star <= (hoverRating || rating)
                                ? "fill-[var(--orange)] text-[var(--orange)]"
                                : "fill-stone-200 text-stone-300"
                                }`}
                            />
                          </button>
                        ))}
                      </div>
                      <div className="sm:text-right pr-2">
                        <span className="block text-xs font-bold text-[#1B1917]">
                          {rating === 0
                            ? t.about_us.select_rating || "Select your rating"
                            : rating === 5
                              ? t.about_us.rating_5 || "Excellent experience!"
                              : rating === 4
                                ? t.about_us.rating_4 || "Very good service"
                                : rating === 3
                                  ? t.about_us.rating_3 || "It was okay"
                                  : rating === 2
                                    ? t.about_us.rating_2 || "Could be better"
                                    : t.about_us.rating_1 || "Disappointing"}
                        </span>
                        <span className="text-[10px] text-stone-500 font-medium">
                          {rating > 0
                            ? `${t.about_us.rated_text || "You rated us"} ${rating} ${t.about_us.out_of_5 || "out of 5 stars"}`
                            : t.about_us.tap_star || "Tap a star to rate"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Review Text */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-stone-600 uppercase tracking-wider block">
                      {t.about_us.your_review || "Your Review"}
                    </label>
                    <textarea
                      rows={4}
                      placeholder={
                        t.about_us.review_placeholder ||
                        "Tell us what you loved or what we can improve..."
                      }
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-200 focus:bg-white focus:border-[var(--olive)] outline-none transition-all text-sm font-medium text-stone-900 placeholder:text-stone-400 resize-none"
                      value={review}
                      onChange={(e) => setReview(e.target.value)}
                      required
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-[var(--olive-dark)] text-white font-bold text-xs tracking-[0.18em] uppercase transition-all duration-300 hover:bg-[var(--orange)] shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      <span>
                        {isSubmitting
                          ? "Submitting..."
                          : t.about_us.submit_review || "Submit Review"}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
