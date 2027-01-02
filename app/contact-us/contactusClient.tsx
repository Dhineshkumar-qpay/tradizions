"use client";

import { useEffect, useRef, useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Briefcase,
  Heart,
  CheckCircle2,
  ChevronRight,
  Clock,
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

export default function ContactUsPageClient() {
  const [loaded, setLoaded] = useState(false);
  const [selectedLang, setSelectedLang] = useState("EN");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await API.post(API_ROUTES.ADDNORMALCONTACTUS, {
        name,
        phone: mobile,
        email,
        description: message,
      });
      console.log(response.data);
      
      if (response.status === 200) {
        setIsSubmitted(true);
        setName("");
        setMobile("");
        setEmail("");
        setMessage("");
      } else {
        alert("Failed to send message. Please try again.");
      }
    } catch (err: any) {
      console.error("Error sending contact message:", err);
      alert(
        err?.response?.data?.message ||
          "An error occurred while sending your message.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const headerRef = useInView();
  const infoRef = useInView();
  const formRef = useInView();

  const hearWords = (t.contact_us?.hear_from_you || "Contact & Live Support").split(" ");
  const headlineFirst = hearWords.slice(0, Math.ceil(hearWords.length / 2)).join(" ");
  const headlineSecond = hearWords.slice(Math.ceil(hearWords.length / 2)).join(" ");

  const mapAddress =
    t.address ||
    "16 Indira Gandhi Street, Palayapalayam, Erode, Tamil Nadu 638011";
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapAddress)}`;
  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapAddress)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <main className="min-h-screen bg-[#FAF8F4] overflow-x-hidden">
      {/* ── HERO + FLOATING FORM SECTION (Reference UI Style) ── */}
      <section className="bg-gradient-to-br from-[#F2F7F6] via-[#F6F9F8] to-[#ECF3F1] border-b border-stone-200/80 py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Side: Heading, Subtitle & Chat Illustration */}
            <div
              ref={headerRef.ref}
              className={`lg:col-span-6 space-y-5 transition-all duration-700 ${
                loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
            >
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--olive)]">
                <span className="w-6 h-0.5 bg-[var(--orange)] rounded-full" />
                <span>{t.contact_us.connect}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12] tracking-[-0.02em]">
                <span className="text-[var(--olive)]">{headlineFirst}</span>{" "}
                <span className="text-[#1B1917]">{headlineSecond}</span>
              </h1>

              <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed max-w-md">
                {t.contact_us.desc}
              </p>

              {/* Two-Tone Chat Bubble Illustration */}
              <div className="pt-4">
                <svg
                  viewBox="0 0 360 220"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full max-w-[330px] sm:max-w-[370px] h-auto"
                  aria-hidden="true"
                >
                  {/* Soft Shadow */}
                  <ellipse cx="145" cy="204" rx="52" ry="5" fill="#D5E2DF" />

                  {/* Main Teal/Olive Speech Bubble */}
                  <path
                    d="M95 58L285 45C295.5 44.2 304 52.8 303.2 63.3L295 148C294.3 157.1 286.9 164.2 277.8 164.6L164 170L106 202L118 166H98C88.6 166 81 158.4 81 149V74.5C81 65.8 87.3 58.6 95 58Z"
                    fill="#204E4A"
                    stroke="#111827"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />

                  {/* Message lines inside main bubble */}
                  <line
                    x1="158"
                    y1="92"
                    x2="255"
                    y2="87"
                    stroke="#FAF8F4"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="158"
                    y1="112"
                    x2="265"
                    y2="107"
                    stroke="#FAF8F4"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="158"
                    y1="132"
                    x2="225"
                    y2="129"
                    stroke="#FAF8F4"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Overlapping Amber/Orange Speech Bubble */}
                  <path
                    d="M32 62C32 41.5 55.5 26 84 26C112.5 26 136 41.5 136 62C136 73.8 128.1 84.3 115.6 90.9L123 114L96.5 97.2C92.5 97.7 88.3 98 84 98C55.5 98 32 82.5 32 62Z"
                    fill="#D97736"
                    stroke="#111827"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />

                  {/* Three dots inside orange bubble */}
                  <circle cx="64" cy="62" r="5" fill="#FAF8F4" stroke="#111827" strokeWidth="2.2" />
                  <circle cx="84" cy="62" r="5" fill="#FAF8F4" stroke="#111827" strokeWidth="2.2" />
                  <circle cx="104" cy="62" r="5" fill="#FAF8F4" stroke="#111827" strokeWidth="2.2" />

                  {/* Accent sparkle lines */}
                  <line x1="296" y1="22" x2="299" y2="33" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
                  <line x1="312" y1="29" x2="322" y2="21" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
                  <line x1="317" y1="45" x2="329" y2="45" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {/* Right Side: Elevated White Message Form Card */}
            <div ref={formRef.ref} className="lg:col-span-6">
              <div className="bg-white rounded-2xl p-7 sm:p-9 shadow-[0_20px_55px_rgba(18,48,45,0.08)] border border-stone-200/70">
                {isSubmitted ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
                    <div className="w-16 h-16 bg-[#F2F7F6] text-[var(--olive)] rounded-2xl flex items-center justify-center mb-5">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#1C2520] mb-2 tracking-tight">
                      {t.contact_us.message_sent}
                    </h3>
                    <p className="text-sm text-stone-500 max-w-sm mb-7 leading-relaxed">
                      {t.contact_us.message_sent_desc}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsSubmitted(false)}
                      className="px-6 py-3 rounded-lg bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      {t.contact_us.send_another}
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-[#1C2520] tracking-tight">
                        {t.contact_us.send_message || "Your Message"}
                      </h2>
                      <p className="text-xs text-stone-500 mt-1">
                        {t.contact_us.form_desc}
                      </p>
                    </div>

                    <form className="space-y-4" onSubmit={handleSubmit}>
                      <div>
                        <label
                          htmlFor="name"
                          className="block text-xs font-semibold text-stone-700 mb-1.5"
                        >
                          {t.contact_us.full_name}
                        </label>
                        <input
                          type="text"
                          id="name"
                          placeholder="e.g. Aditi Sharma"
                          className="w-full px-4 py-3 bg-[#F3F6F5] border border-stone-200/80 rounded-lg focus:outline-none focus:bg-white focus:border-[var(--olive)] transition-all text-sm text-stone-900 placeholder:text-stone-400"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="mobile"
                          className="block text-xs font-semibold text-stone-700 mb-1.5"
                        >
                          {t.contact_us.mobile}
                        </label>
                        <input
                          type="tel"
                          id="mobile"
                          placeholder="+91 00000 00000"
                          className="w-full px-4 py-3 bg-[#F3F6F5] border border-stone-200/80 rounded-lg focus:outline-none focus:bg-white focus:border-[var(--olive)] transition-all text-sm text-stone-900 placeholder:text-stone-400"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="block text-xs font-semibold text-stone-700 mb-1.5"
                        >
                          {t.contact_us.email}
                        </label>
                        <input
                          type="email"
                          id="email"
                          placeholder="aditi@example.com"
                          className="w-full px-4 py-3 bg-[#F3F6F5] border border-stone-200/80 rounded-lg focus:outline-none focus:bg-white focus:border-[var(--olive)] transition-all text-sm text-stone-900 placeholder:text-stone-400"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="message"
                          className="block text-xs font-semibold text-stone-700 mb-1.5"
                        >
                          {t.contact_us.help_text}
                        </label>
                        <textarea
                          id="message"
                          rows={4}
                          placeholder="Type your message here..."
                          className="w-full px-4 py-3 bg-[#F3F6F5] border border-stone-200/80 rounded-lg focus:outline-none focus:bg-white focus:border-[var(--olive)] transition-all text-sm text-stone-900 placeholder:text-stone-400 resize-none"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          required
                        />
                      </div>

                      <div className="pt-1">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full py-3.5 px-6 rounded-lg bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-sm font-bold transition-colors cursor-pointer disabled:opacity-60 shadow-sm"
                        >
                          {isSubmitting ? "Sending..." : t.contact_us.submit}
                        </button>
                      </div>
                    </form>

                    {/* Trust badges below form */}
                    <div className="mt-6 pt-5 border-t border-stone-100 grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-[#F2F7F6] text-[var(--olive)] shrink-0">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <p className="text-[11px] font-semibold text-stone-600 leading-tight">
                          {t.contact_us.response_24h}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-[var(--orange)]/10 text-[var(--orange)] shrink-0">
                          <Heart className="w-4 h-4" />
                        </div>
                        <p className="text-[11px] font-semibold text-stone-600 leading-tight">
                          {t.contact_us.expert_cons}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT CHANNELS & CORPORATE SUPPORT (Same Data) ── */}
      <section ref={infoRef.ref} className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <span className="text-[11px] font-bold text-[var(--olive)] tracking-[0.22em] uppercase block mb-1">
              {t.contact_us.hub}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C2520] tracking-tight">
              {t.contact_us.comm}
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-stone-200 text-xs font-semibold text-stone-700 self-start sm:self-auto">
            <Clock className="w-3.5 h-3.5 text-[var(--olive)]" />
            <span>{t.contact_us.office_hours}: 09:30 AM — 06:30 PM</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Headquarters Address */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-6 flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-11 h-11 rounded-xl bg-[#F2F7F6] text-[var(--olive)] flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t.contact_us.active_hub}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#1C2520] mb-1.5">
                {t.contact_us.hq}
              </h3>
              <p className="text-xs font-bold uppercase tracking-wider text-stone-800 mb-1">
                Tradizions.
              </p>
              <p className="text-sm text-stone-600 leading-relaxed">
                {t.address}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.open(googleMapsUrl, "_blank")}
              className="mt-6 pt-4 border-t border-stone-100 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--olive)] hover:text-[var(--orange)] transition-colors cursor-pointer"
            >
              <span>{t.contact_us.view_map}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 2: Direct Email & WhatsApp Support */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-6 flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow space-y-5">
            <a
              href="mailto:support@tradizions.in"
              className="group flex items-center justify-between p-4 rounded-xl bg-[#FAF8F4] border border-stone-200/70 hover:border-[var(--olive)] transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-white border border-stone-200 text-[var(--olive)] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                    {t.contact_us.email_support}
                  </p>
                  <p className="text-sm font-bold text-[#1C2520] truncate">
                    support@tradizions.in
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-[var(--orange)] shrink-0" />
            </a>

            <a
              href="https://wa.me/919940620019"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between p-4 rounded-xl bg-[#FAF8F4] border border-stone-200/70 hover:border-emerald-600 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-white border border-stone-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                    {t.contact_us.whatsapp_support}
                  </p>
                  <p className="text-sm font-bold text-[#1C2520]">
                    +91 99406 20019
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-emerald-600 shrink-0" />
            </a>
          </div>

          {/* Card 3: Corporate & Enterprise Inquiries */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-6 flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-11 h-11 rounded-xl bg-[var(--orange)]/10 text-[var(--orange)] flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400 block">
                    {t.corporate}
                  </span>
                  <h3 className="text-lg font-bold text-[#1C2520]">
                    {t.contact_us.enterprise}
                  </h3>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mb-5">
                {t.contact_us.enterprise_desc}
              </p>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-stone-100 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-stone-500 font-medium">
                  {t.contact_us.email_inquiries}
                </span>
                <span className="font-bold text-[#1C2520]">
                  support@tradizions.in
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500 font-medium">
                  {t.contact_us.contact_number}
                </span>
                <span className="font-bold text-[#1C2520]">
                  99406 20018
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── GOOGLE MAP SECTION (Visit Our Hub) ── */}
        <div className="relative h-[380px] sm:h-[420px] w-full rounded-2xl overflow-hidden shadow-xs border border-stone-200/80 bg-stone-100">
          <iframe
            title="Tradizions Location - Google Maps"
            src={googleMapsEmbedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />

          <div className="absolute bottom-4 left-4 right-4 sm:right-auto p-5 bg-white/95 backdrop-blur-md rounded-xl border border-stone-200 shadow-lg sm:max-w-xs">
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--olive-dark)] flex items-center justify-center text-white shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <h4 className="text-sm sm:text-base font-bold text-[#1C2520]">
                {t.contact_us.visit_hub}
              </h4>
            </div>
            <p className="text-stone-600 text-xs leading-relaxed mb-3">
              {t.contact_us.visit_desc}
            </p>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--olive-dark)] hover:text-[var(--orange)] transition-colors cursor-pointer"
              onClick={() => window.open(googleMapsUrl, "_blank")}
            >
              <span>{t.contact_us.directions}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
