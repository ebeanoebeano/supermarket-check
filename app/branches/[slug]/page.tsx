import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock3, MapPin, Phone, Star } from "lucide-react";
import { branches } from "../../data/branches";

export function generateStaticParams() { return branches.map((branch) => ({ slug: branch.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const branch = branches.find((item) => item.slug === slug);
  return {
    title: branch ? `${branch.name} | JOVIT` : "Branch | JOVIT",
    description: branch?.description ?? "Find a JOVIT establishment near you.",
    openGraph: branch ? { title: `${branch.name} | JOVIT`, description: branch.description, images: [{ url: "/images/jovit-logo-mascot.png", width: 512, height: 512, alt: "JOVIT — Irresistible Experience" }] } : undefined,
  };
}

export default async function BranchPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const branch = branches.find((item) => item.slug === slug);
  if (!branch) return <main className="site-container py-32 text-center"><h1 className="section-title">Branch not found</h1><Link href="/#establishments" className="primary-button mt-8 inline-flex">Back to establishments</Link></main>;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.address)}`;
  const phoneUrl = branch.phone ? `tel:${branch.phone.replace(/\s/g, "")}` : "#contact";
  const branchJsonLd = {
    "@context": "https://schema.org",
    "@type": branch.category === "Hotel" ? "Hotel" : "LocalBusiness",
    name: branch.name,
    description: branch.description,
    telephone: branch.phone,
    address: { "@type": "PostalAddress", streetAddress: branch.address, addressRegion: branch.state, addressCountry: "NG" },
    url: `https://jovit.com.ng/branches/${branch.slug}`,
    openingHours: branch.hours,
  };
  return <main className="min-h-screen bg-background"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(branchJsonLd) }} /><div className="site-container py-8"><Link href="/#establishments" className="inline-flex items-center gap-2 text-sm font-bold text-primary"><ArrowLeft size={16} /> All establishments</Link><div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_.9fr] lg:items-center"><div><div className="flex flex-wrap items-center gap-3"><span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">{branch.category}</span>{branch.tag && <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-bold text-accent">{branch.tag}</span>}</div><h1 className="mt-5 text-5xl font-bold leading-tight sm:text-6xl">{branch.name}</h1><p className="mt-6 flex items-start gap-3 text-lg leading-8 text-muted"><MapPin className="mt-1 shrink-0 text-secondary" />{branch.address}</p><p className="mt-6 max-w-2xl text-lg leading-8 text-muted">{branch.description}</p><div className="mt-8 flex flex-wrap gap-3"><a href={phoneUrl} className="primary-button"><Phone size={18} /> Call branch</a>{branch.externalSite ? <a href={branch.externalSite} target="_blank" rel="noreferrer" className="secondary-button">Visit Site <ArrowRight size={18} /></a> : <a href={mapUrl} target="_blank" rel="noreferrer" className="secondary-button">Get Directions <ArrowRight size={18} /></a>}</div></div><div className="relative overflow-hidden rounded-[2rem] bg-background p-6"><div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-primary-light/20 blur-3xl" /><Image src="/images/jovit-logo-mascot.png" alt="JOVIT" width={500} height={380} className="relative w-full object-contain" /></div></div><div className="mt-16 grid gap-5 md:grid-cols-3"><div className="info-panel"><Clock3 className="text-secondary" /><h2 className="mt-4 font-bold">Opening hours</h2><p className="mt-2 text-muted">{branch.hours}</p></div><div className="info-panel"><Star className="text-secondary" fill="currentColor" /><h2 className="mt-4 font-bold">Guest rating</h2><p className="mt-2 text-muted">{branch.rating ? `${branch.rating} / 5${branch.reviews ? ` from ${branch.reviews} reviews` : ""}` : "Tell us about your visit"}</p></div><div className="info-panel"><MapPin className="text-secondary" /><h2 className="mt-4 font-bold">Services</h2><p className="mt-2 text-muted">{branch.services.join(" · ")}</p></div></div><section className="mt-16 grid gap-8 lg:grid-cols-2"><div><p className="eyebrow">See the space</p><h2 className="section-title">A warm JOVIT welcome.</h2><p className="mt-4 leading-8 text-muted">We’re preparing more photos and details for this branch. For the latest updates, follow JOVIT or contact the team directly.</p></div><div className="grid grid-cols-2 gap-4"><div className="gallery-placeholder">JOVIT<br />{branch.state}</div><div className="gallery-placeholder">Visit us<br />today</div></div></section></div></main>;
}
