"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BedDouble, ChevronDown, Clock3, Coffee, Globe2, HeartHandshake, MapPin, Menu, Phone, Search, ShieldCheck, ShoppingBag, Sparkles, Star, UtensilsCrossed, X } from "lucide-react";
import { branches, categoryFilters, promotions, type BranchCategory } from "../data/branches";
import { JovitFooter, JovitNav } from "./JovitChrome";

const deliveryUrl = "https://jovit-delivery.web.app";
const whatsappUrl = "https://wa.me/2348138137562";
const socialLinks = [
  { label: "Facebook", href: "https://www.facebook.com/p/Jovit-Mall-Aba-61577295038235/" },
  { label: "Instagram", href: "https://www.instagram.com/jovitmall/" },
  { label: "TikTok", href: "https://www.tiktok.com/@jovit.mall.aba" },
];

function isBranchOpen(hours: string): boolean {
  if (hours.toLowerCase().includes("24")) return true;
  const match = hours.match(/(\d+)\s*(AM|PM)\s*-\s*(\d+)\s*(AM|PM)/i);
  if (!match) return false;
  const current = new Intl.DateTimeFormat("en-NG", { timeZone: "Africa/Lagos", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
  const hour = Number(current.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(current.find((part) => part.type === "minute")?.value ?? 0);
  const toMinutes = (value: string, period: string): number => {
    let normalized = Number(value) % 12;
    if (period.toUpperCase() === "PM") normalized += 12;
    return normalized * 60;
  };
  const now = hour * 60 + minute;
  return now >= toMinutes(match[1], match[2]) && now <= toMinutes(match[3], match[4]);
}

function Stat({ value, label }: { value: string; label: string }) {
  return <div><strong className="text-3xl font-bold text-primary">{value}</strong><span className="mt-1 block text-sm text-muted">{label}</span></div>;
}

function BranchCard({ branch }: { branch: typeof branches[number] }) {
  const open = isBranchOpen(branch.hours);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.address)}`;
  const phoneUrl = branch.phone ? `tel:${branch.phone.replace(/\s/g, "")}` : "#contact";
  const categoryIcon = branch.category === "Hotel" ? BedDouble : branch.category === "Restaurant" ? UtensilsCrossed : branch.category === "Mall" ? ShoppingBag : Coffee;
  const Icon = categoryIcon;
  return (
    <article className="branch-card flex h-full flex-col rounded-3xl border border-border bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary"><Icon size={14} />{branch.category}</span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${open ? "bg-green-50 text-primary" : "bg-stone-100 text-muted"}`}>{open ? "Open now" : "Closed"}</span>
      </div>
      <div className="mt-5 flex-1">
        <div className="flex items-start justify-between gap-3"><h3 className="text-xl font-bold leading-tight text-ink">{branch.name}</h3>{branch.tag && <span className="rounded-md bg-purple-50 px-2 py-1 text-xs font-bold text-accent">{branch.tag}</span>}</div>
        <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-muted"><MapPin size={16} className="mt-1 shrink-0 text-secondary" />{branch.address}</p>
        <p className="mt-3 text-sm leading-6 text-muted">{branch.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">{branch.services.map((service) => <span key={service} className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-muted">{service}</span>)}</div>
      </div>
      <div className="mt-5 border-t border-border pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted"><span className="flex items-center gap-2"><Clock3 size={15} className="text-secondary" />{branch.hours}</span>{branch.rating && <span className="flex items-center gap-1 font-semibold text-ink"><Star size={15} fill="currentColor" className="text-secondary" />{branch.rating}{branch.reviews ? ` (${branch.reviews})` : ""}</span>}</div>
        <div className="mt-4 flex flex-wrap gap-2"><a href={phoneUrl} className="action-button bg-primary text-white">Call</a><a href={whatsappUrl} target="_blank" rel="noreferrer" className="action-button bg-green-50 text-primary">WhatsApp</a><a href={mapUrl} target="_blank" rel="noreferrer" className="action-button bg-stone-100 text-ink">Directions</a></div>
        <Link href={`/branches/${branch.slug}`} className="mt-3 flex items-center justify-between rounded-xl border border-primary px-4 py-2.5 text-sm font-bold text-primary transition hover:bg-primary hover:text-white">View Branch <ArrowRight size={16} /></Link>
      </div>
    </article>
  );
}

export default function JovitHome() {
  const [category, setCategory] = useState<(typeof categoryFilters)[number]>("All");
  const [state, setState] = useState<"All" | "Abia" | "Rivers">("All");
  const [query, setQuery] = useState("");
  const [faq, setFaq] = useState<number | null>(0);
  const filteredBranches = useMemo(() => branches.filter((branch) => (category === "All" || branch.category === category) && (state === "All" || branch.state === state) && `${branch.name} ${branch.address}`.toLowerCase().includes(query.toLowerCase())), [category, state, query]);
  const faqs = [
    ["What is JOVIT?", "JOVIT is a Nigerian business group bringing together supermarkets, fast food outlets, restaurants, a shopping mall and hotels across Abia and Rivers States."],
    ["Which states do you operate in?", "We currently operate across Abia and Rivers States, with branches in Umuahia, Aba and Port Harcourt."],
    ["Do you deliver?", <>Yes. Order online through <a className="font-bold text-primary underline" href={deliveryUrl} target="_blank" rel="noreferrer">JOVIT Delivery</a>.</>],
    ["Are the hotels bookable online?", "Please call the hotel directly, or use the hotel’s own website where one is available."],
    ["How do I find the nearest branch?", "Search by your area above, then use Get Directions on a branch card to open Google Maps."],
  ];
  return <div className="min-h-screen bg-background text-ink">
    <JovitNav />
    <div className="hero-pattern relative overflow-hidden"><div className="absolute -right-24 top-16 h-72 w-72 rounded-full bg-primary-light/20 blur-3xl" /><div className="absolute left-1/2 top-12 h-20 w-20 rounded-full border-8 border-secondary/20" />
      <div className="site-container relative grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_.9fr] lg:py-24"><div><p className="eyebrow">Aba · Umuahia · Port Harcourt</p><h1 className="mt-5 max-w-3xl text-5xl font-bold leading-[1.04] tracking-tight text-ink sm:text-6xl lg:text-7xl">Groceries, meals, shopping, and a place to stay.</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-muted">JOVIT runs supermarkets, fast food outlets, restaurants, a shopping mall and hotels across Abia and Rivers States. Wherever you are in Umuahia, Aba or Port Harcourt, there is a branch near you.</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><a href={deliveryUrl} target="_blank" rel="noreferrer" className="primary-button">Order Delivery Online <ArrowRight size={18} /></a><a href="#establishments" className="secondary-button">Explore Our Branches</a></div></div><div className="relative mx-auto w-full max-w-md"><div className="hero-logo-glow" /><Image src="/images/jovit-logo-mascot.png" alt="JOVIT — Irresistible Experience" width={430} height={330} priority className="relative z-10 w-full object-contain drop-shadow-2xl" /><span className="floating-leaf leaf-one">✦</span><span className="floating-leaf leaf-two">●</span><span className="floating-leaf leaf-three">✦</span></div></div>
    </div>
    <div className="border-y border-border bg-white"><div className="site-container grid grid-cols-1 gap-6 py-8 sm:grid-cols-3"><Stat value="9" label="Establishments" /><Stat value="2" label="States" /><Stat value="5000+" label="Customers served" /></div></div>
    <main>
      <section id="establishments" className="site-container scroll-mt-24 py-20"><div className="max-w-2xl"><p className="eyebrow">Find your next stop</p><h2 className="section-title">Our establishments</h2><p className="mt-4 text-lg leading-8 text-muted">One group, many ways to make everyday life better.</p></div><div className="mt-8 flex flex-col gap-4"><div className="flex flex-wrap gap-2">{categoryFilters.map((item) => <button key={item} onClick={() => setCategory(item)} className={`filter-chip ${category === item ? "filter-chip-active" : ""}`}>{item}</button>)}</div><div className="flex flex-col gap-3 sm:flex-row"><select value={state} onChange={(event) => setState(event.target.value as "All" | "Abia" | "Rivers")} className="control-input sm:max-w-40"><option>All</option><option>Abia</option><option>Rivers</option></select><label className="control-input flex flex-1 items-center gap-3"><Search size={18} className="text-muted" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by branch name or area" /></label></div></div><div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{filteredBranches.map((branch) => <BranchCard key={branch.slug} branch={branch} />)}</div>{filteredBranches.length === 0 && <div className="mt-8 rounded-3xl border border-dashed border-border bg-white p-12 text-center"><Search className="mx-auto text-secondary" size={32} /><h3 className="mt-4 text-xl font-bold">No branches match that search</h3><p className="mt-2 text-muted">Try another area or clear one of the filters.</p></div>}</section>
      <section className="bg-ink py-20 text-white"><div className="site-container"><div className="max-w-2xl"><p className="eyebrow text-primary-light">Why JOVIT</p><h2 className="section-title text-white">Made for the way you live.</h2></div><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[[HeartHandshake, "Community First", "We build welcoming places that feel close to home."], [ShieldCheck, "Quality Guaranteed", "Carefully selected products, fresh meals and thoughtful stays."], [Sparkles, "Affordable Prices", "Good value for everyday essentials and memorable moments."], [Globe2, "Multiple Locations", "9 locations across Abia and Rivers States." ]].map(([Icon, title, text]) => { const FeatureIcon = Icon as typeof HeartHandshake; return <div key={title as string} className="rounded-3xl border border-white/10 bg-white/5 p-6"><FeatureIcon className="text-primary-light" size={28} /><h3 className="mt-6 text-xl font-bold">{title as string}</h3><p className="mt-3 leading-7 text-white/70">{text as string}</p></div>; })}</div></div></section>
      <section className="site-container py-20"><div className="rounded-3xl border border-border bg-white p-8 sm:p-12"><p className="eyebrow">What’s happening</p><h2 className="section-title">Promotions & announcements</h2>{promotions.length ? <div className="mt-8 grid gap-4 sm:grid-cols-2">{promotions.map((promotion) => <div key={promotion.title} className="rounded-2xl bg-background p-5"><p className="text-sm font-bold text-secondary">{promotion.branch}</p><h3 className="mt-2 text-xl font-bold">{promotion.title}</h3><p className="mt-2 text-muted">{promotion.text}</p><p className="mt-4 text-xs text-muted">Ends {promotion.expiryDate}</p></div>)}</div> : <div className="mt-8 rounded-2xl bg-background p-8 text-center"><p className="font-semibold">No new announcements today.</p><p className="mt-2 text-sm text-muted">Check back soon for something delicious, useful or exciting.</p></div>}</div></section>
      <section id="why-jovit" className="site-container pb-20"><div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]"><div><p className="eyebrow">Questions, answered</p><h2 className="section-title">A little more about JOVIT.</h2></div><div className="divide-y divide-border rounded-3xl border border-border bg-white px-6">{faqs.map(([question, answer], index) => <div key={question as string}><button onClick={() => setFaq(faq === index ? null : index)} className="flex w-full items-center justify-between gap-4 py-5 text-left font-bold"><span>{question as string}</span><ChevronDown size={18} className={`shrink-0 transition-transform ${faq === index ? "rotate-180 text-secondary" : ""}`} /></button>{faq === index && <div className="pb-5 pr-8 leading-7 text-muted">{answer}</div>}</div>)}</div></div></section>
    </main>
    <JovitFooter />
    <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="Chat with JOVIT on WhatsApp" className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-xl transition hover:-translate-y-1 hover:bg-primaryDark"><Phone size={22} /></a>
  </div>;
}
