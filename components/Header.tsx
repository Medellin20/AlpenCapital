"use client";
import { LanguageSelect, useTranslate } from "@/components/Language";

import BrandLogo from "@/components/BrandLogo";
import { contactPhones } from "@/lib/contact";
import PhoneNumber from "@/components/PhoneNumber";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Phone } from "lucide-react";
import type { PublicSettings } from "@/lib/types";

const NAV = [
  { href: "/solutions/pret-personnel", label: "Prêt personnel" },
  { href: "/solutions/pret-professionnel", label: "Prêt professionnel" },
  { href: "/solutions/pret-immobilier", label: "Prêt immobilier" },
  { href: "/contact", label: "Contact" },
];

export default function Header({ settings }: { settings: PublicSettings }) {
  const tr = useTranslate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={` sticky top-0 z-50 border-b border-line bg-paper/95 transition-shadow duration-300 ${
        scrolled
          ? "shadow-soft backdrop-blur-md"
          : ""
      }`}
    >
      <div className="container-page flex h-[76px] xl:max-w-[1380px] items-center justify-between gap-3">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <BrandLogo name={settings.societe} />
        </Link>

        <nav className="hidden items-center gap-5 xl:flex 2xl:gap-7">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative text-[14px] font-medium text-ink/75 transition-colors hover:text-crimson"
            >
              {tr(item.label)}
              <span className="absolute -bottom-1 left-0 h-[2px] w-0 rounded-full bg-amber transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 xl:flex">
          <div className="grid gap-1">
            {contactPhones(settings.telephone).map((phone) => (
              <a key={phone.href}
                href={phone.href}
                className="flex shrink-0 items-center gap-2 whitespace-nowrap font-mono text-[13px] text-ink/70 transition-colors hover:text-crimson"
              >
                <Phone size={14} />
                <PhoneNumber value={phone.value} />
              </a>
            ))}
          </div>
          <Link href="/demande" className="btn-primary shrink-0">
            {tr("Demander un prêt")}
          </Link>
        </div>

        <LanguageSelect />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? tr("Fermer le menu") : tr("Ouvrir le menu")}
          aria-expanded={open}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-white xl:hidden"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line bg-paper xl:hidden"
          >
            <div className="container-page flex flex-col gap-1 py-4">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-[15px] font-medium text-ink/80 transition-colors hover:bg-ivory hover:text-crimson"
                >
                  {tr(item.label)}
                </Link>
              ))}
              {contactPhones(settings.telephone).map((phone) => (
                <a key={phone.href}
                  href={phone.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-3 font-mono text-[14px] font-medium text-crimson"
                >
                  <Phone size={16} />
                  <PhoneNumber value={phone.value} />
                </a>
              ))}
              <Link
                href="/demande"
                onClick={() => setOpen(false)}
                className="btn-primary mt-2 w-full"
              >
                {tr("Demander un prêt")}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
