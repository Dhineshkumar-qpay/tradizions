"use client";

import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin, ArrowRight, Leaf } from "lucide-react";

import {
  FaFacebook as Facebook,
  FaInstagram as Instagram,
  FaTwitter as Twitter,
  FaYoutube as Youtube,
  FaWhatsapp,
} from "react-icons/fa";
import { useEffect, useState } from "react";
import { API } from "@/service/api_service";
import { API_ROUTES } from "@/routes/api_routes";
import en from "@/languages/en.json";
import ta from "@/languages/ta.json";
import hi from "@/languages/hi.json";

const translations: Record<string, any> = {
  EN: en,
  TA: ta,
  HI: hi,
};

export default function Footer() {
  const socialLinks = [
    {
      icon: "https://cdn-icons-png.flaticon.com/128/145/145802.png",
      href: "https://www.facebook.com/Tradizions/",
    },
    {
      icon: "https://cdn-icons-png.flaticon.com/128/3955/3955024.png",
      href: "https://www.instagram.com/tradizions.in/",
    },
  ];
  const currentYear = new Date().getFullYear();

  const [selectedLang, setSelectedLang] = useState("EN");
  const t = translations[selectedLang] || translations["EN"];

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setToastMessage(null);

    try {
      await API.post(API_ROUTES.NEWSLETTER, { email });
      setToastMessage({
        type: "success",
        text: "Successfully subscribed to newsletter!",
      });
      setEmail("");
    } catch (err: any) {
      console.log(err);
      if (err.response?.status === 400) {
        setToastMessage({
          type: "error",
          text:
            err.response?.data?.message ||
            "Invalid email or already subscribed.",
        });
      } else {
        setToastMessage({
          type: "error",
          text:
            err.response?.message ?? "Failed to subscribe. Please try again.",
        });
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  useEffect(() => {
    const updateLang = () => {
      const savedLang = localStorage.getItem("selectedLang");
      if (savedLang && translations[savedLang]) {
        setSelectedLang(savedLang);
      }
    };

    updateLang();
    window.addEventListener("languageChange", updateLang);
    return () => window.removeEventListener("languageChange", updateLang);
  }, []);

  return (
    <footer className="relative overflow-hidden bg-[var(--olive-dark)] text-white border-t-2 border-[var(--orange)]">
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 items-start">
          {/* 1. Brand Logo & Tagline */}
          <div className="lg:col-span-3 flex flex-col items-start gap-4">
            <Link
              href="/"
              className="group inline-flex flex-col items-start rounded-md bg-white px-3.5 py-2 shadow-sm"
            >
              <div className="w-[180px] h-[64px] overflow-hidden flex items-center">
                <Image
                  src="/app-logo.png"
                  alt="Tradizions Logo"
                  width={498}
                  height={332}
                  className="w-full h-auto max-w-none object-contain object-left transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <span className="-mt-1 text-[10px] font-semibold tracking-wide text-[var(--olive-dark)]">
                Rooted in Tradition. Curated for Today
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-white/75 max-w-xs">
              {t.footer_description}
            </p>
          </div>

          {/* 2. Quick Links */}
          <div className="lg:col-span-3">
            <h4 className="mb-5 text-base font-bold uppercase tracking-wider text-[var(--orange)]">
              {t.quick_links || "Quick links"}
            </h4>
            <ul className="space-y-3 text-sm font-medium text-white/80">
              {[
                { name: t.shop || "Shop All", path: "/shop" },
                { name: t.aboutUs || "About Us", path: "/about-us" },
                {
                  name: t.terms || "Terms of Service",
                  path: "/policies/terms-and-conditions",
                },
                {
                  name: t.privacyPolicy || "Privacy Policy",
                  path: "/policies/privacy-policy",
                },
                {
                  name: `${t.shipping || "Shipping"} | ${t.cancellation || "Cancellations"}`,
                  path: "/policies/shipping-policy",
                },
                { name: t.blog || "Blog", path: "/blog" },
              ].map((link) => (
                <li key={link.path}>
                  <Link
                    href={link.path}
                    className="hover:text-[var(--orange)] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Contact Us */}
          <div className="lg:col-span-3">
            <h4 className="mb-5 text-base font-bold uppercase tracking-wider text-[var(--orange)]">
              {t.contactUs || "Contact Us"}
            </h4>
            <div className="space-y-2.5 text-sm font-medium text-white/80">
              <p>
                Phone:{" "}
                <a
                  href="tel:+919940620019"
                  className="hover:text-[var(--orange)] transition-colors"
                >
                  +91 99406 20019
                </a>
              </p>
              <p>
                E-mail:{" "}
                <a
                  href="mailto:support@tradizions.in"
                  className="hover:text-[var(--orange)] transition-colors"
                >
                  support@tradizions.in
                </a>
              </p>
              <p className="text-xs leading-relaxed text-white/70 pt-1">
                {t.address}
              </p>
            </div>

            {/* Social Icons Row */}
            <div className="mt-5 flex items-center gap-4 text-white/85">
              <Link
                href="https://www.facebook.com/Tradizions/"
                target="_blank"
                aria-label="Facebook"
                className="hover:text-[var(--orange)] transition-transform hover:scale-110"
              >
                <Facebook className="w-5 h-5" />
              </Link>
              <Link
                href="https://www.instagram.com/tradizions.in/"
                target="_blank"
                aria-label="Instagram"
                className="hover:text-[var(--orange)] transition-transform hover:scale-110"
              >
                <Instagram className="w-5 h-5" />
              </Link>
              <a
                href="https://wa.me/919940620019"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="hover:text-[var(--whatsapp)] transition-transform hover:scale-110"
              >
                <FaWhatsapp className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* 4. Register for extra benefits (Newsletter) */}
          <div className="lg:col-span-3">
            <h4 className="mb-5 text-base font-bold uppercase tracking-wider text-[var(--orange)]">
              {t.newsletter || "Register for extra benefits"}
            </h4>

            <form
              onSubmit={handleSubscribe}
              className="flex items-center overflow-hidden rounded-full border border-white/25 bg-white/10 max-w-xs focus-within:border-[var(--orange)] transition-colors"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
                placeholder={t.contact_us?.email || "Email"}
                className="flex-1 min-w-0 bg-transparent px-4 py-2.5 text-sm font-medium text-white placeholder:text-white/55 focus:outline-none disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={isLoading}
                aria-label="Subscribe"
                className="flex items-center justify-center bg-[var(--orange)] px-4 py-3 text-white hover:bg-[var(--orange-dark)] transition-colors cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4 text-white" />
                )}
              </button>
            </form>

            {t.newsletter_text && (
              <p className="mt-3 text-xs leading-relaxed text-white/70">
                {t.newsletter_text}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 border-t border-white/10 pt-6 text-center">
          <p className="text-xs sm:text-sm font-semibold text-white/65 tracking-wide">
            © {currentYear}, TRADIZIONS
          </p>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-50 animate-fade-in-up">
          <div
            className={`px-6 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-bold tracking-wide ${toastMessage.type === "success" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-red-50 text-red-600 border border-red-100"}`}
          >
            {toastMessage.text}
          </div>
        </div>
      )}
    </footer>
  );
}
