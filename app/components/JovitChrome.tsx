"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { useState } from "react";

const deliveryUrl = "https://jovit-delivery.web.app";
const socialLinks = [
  ["Facebook", "https://www.facebook.com/p/Jovit-Mall-Aba-61577295038235/"],
  ["Instagram", "https://www.instagram.com/jovitmall/"],
  ["TikTok", "https://www.tiktok.com/@jovit.mall.aba"],
  ["WhatsApp", "https://wa.me/2348138137562"],
] as const;

export function JovitNav() {
  const [open, setOpen] = useState(false);
  const links = [
    ["Home", "/"],
    ["Our Establishments", "/#establishments"],
    ["Why JOVIT", "/#why-jovit"],
    ["Contact", "/#contact"],
  ] as const;

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-white/95 shadow-sm backdrop-blur">
      <div className="site-container flex min-h-20 items-center justify-between gap-4">
        <Link href="/" aria-label="JOVIT home" className="shrink-0">
          <Image src="/images/jovit-logo-mascot.png" alt="JOVIT — Irresistible Experience" width={170} height={126} className="h-12 w-auto object-contain sm:h-14" priority />
        </Link>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
          {links.map(([label, href]) => <Link key={label} href={href} className="nav-link">{label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 sm:flex">
          <a href={deliveryUrl} target="_blank" rel="noreferrer" className="secondary-button px-4 py-2.5 text-sm">Order Delivery</a>
          <a href="#establishments" className="primary-button px-4 py-2.5 text-sm">Explore Branches <ArrowRight size={16} /></a>
        </div>
        <button type="button" className="rounded-xl p-2 text-primary lg:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
          {open ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>
      {open && <nav className="border-t border-border bg-white px-5 py-4 lg:hidden" aria-label="Mobile navigation">
        <div className="site-container flex flex-col gap-2 px-0">
          {links.map(([label, href]) => <Link key={label} href={href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 font-semibold text-muted hover:bg-background hover:text-primary">{label}</Link>)}
          <a href={deliveryUrl} target="_blank" rel="noreferrer" className="primary-button mt-2">Order Delivery Online <ArrowRight size={17} /></a>
        </div>
      </nav>}
    </header>
  );
}

export function JovitFooter() {
  return (
    <footer id="contact" className="border-t border-border bg-white">
      <div className="site-container grid gap-10 py-12 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label="JOVIT home"><Image src="/images/jovit-logo-mascot.png" alt="JOVIT — Irresistible Experience" width={170} height={126} className="h-16 w-auto object-contain" /></Link>
          <p className="mt-4 max-w-sm leading-7 text-muted">Irresistible Experience across supermarkets, restaurants, fast food outlets, a mall and hotels in Abia and Rivers States.</p>
        </div>
        <div>
          <h2 className="footer-heading">Our Establishments</h2>
          <div className="grid gap-2 text-sm text-muted"><Link href="/#establishments" className="hover:text-primary">Supermarkets</Link><Link href="/#establishments" className="hover:text-primary">Restaurants & Fast Food</Link><Link href="/#establishments" className="hover:text-primary">Hotels</Link><Link href="/#establishments" className="hover:text-primary">JOVIT Mall Aba</Link></div>
        </div>
        <div>
          <h2 className="footer-heading">Follow JOVIT</h2>
          <div className="flex flex-wrap gap-3 text-sm font-semibold text-primary">{socialLinks.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer" className="hover:text-secondary">{label}</a>)}</div>
          <p className="mt-5 text-sm text-muted">Aba · Umuahia · Port Harcourt</p>
        </div>
      </div>
      <div className="border-t border-border"><div className="site-container flex flex-col gap-3 py-5 text-sm text-muted sm:flex-row sm:items-center sm:justify-between"><span>© 2026 JOVIT Group. All rights reserved.</span><div className="flex gap-4"><Link href="/privacy" className="hover:text-primary">Privacy</Link><Link href="/terms" className="hover:text-primary">Terms</Link></div></div></div>
    </footer>
  );
}
