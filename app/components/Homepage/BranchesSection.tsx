"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Clock3,
  Coffee,
  MapPin,
  Search,
  ShoppingBag,
  ShoppingCart,
  Star,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { branches, categoryFilters } from "../../data/branches";

const WHATSAPP_URL = "https://wa.me/2348138137562";

type StateFilter = "All" | "Abia" | "Rivers";
const stateFilters: StateFilter[] = ["All", "Abia", "Rivers"];

const categoryIcons: Record<string, LucideIcon> = {
  Hotel: BedDouble,
  Restaurant: UtensilsCrossed,
  Mall: ShoppingBag,
  Supermarket: ShoppingCart,
};

/** Returns true/false when hours can be read, or null when unknown (badge is hidden). */
function isBranchOpen(hours?: string): boolean | null {
  if (!hours) return null;
  if (hours.toLowerCase().includes("24")) return true;
  const match = hours.match(/(\d+)\s*(AM|PM)\s*-\s*(\d+)\s*(AM|PM)/i);
  if (!match) return null;

  const parts = new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(new Date());
  const hour =
    Number(parts.find((part) => part.type === "hour")?.value ?? 0) % 24;
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  const now = hour * 60 + minute;

  const toMinutes = (value: string, period: string): number => {
    let normalized = Number(value) % 12;
    if (period.toUpperCase() === "PM") normalized += 12;
    return normalized * 60;
  };
  const opens = toMinutes(match[1], match[2]);
  const closes = toMinutes(match[3], match[4]);

  // Handles places that close after midnight (e.g. 8 AM - 12 AM)
  return closes <= opens ? now >= opens || now <= closes : now >= opens && now <= closes;
}

function BranchCard({
  branch,
  index,
}: {
  branch: (typeof branches)[number];
  index: number;
}) {
  const open = isBranchOpen(branch.hours);
  const Icon = categoryIcons[branch.category] ?? Coffee;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    branch.address,
  )}`;
  const phoneUrl = branch.phone ? `tel:${branch.phone.replace(/\s/g, "")}` : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.08 }}
      className="flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-dark-elevated"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary dark:text-primaryLight">
          <Icon size={14} />
          {branch.category}
        </span>
        {open !== null && (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-bold ${
              open
                ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
            }`}
          >
            {open ? "Open now" : "Closed"}
          </span>
        )}
      </div>

      <div className="mt-5 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold leading-tight text-gray-900 dark:text-white">
            {branch.name}
          </h3>
          {branch.tag && (
            <span className="shrink-0 rounded-md bg-accent/10 px-2 py-1 text-xs font-bold text-accent">
              {branch.tag}
            </span>
          )}
        </div>
        <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
          <MapPin size={16} className="mt-1 shrink-0 text-accent" />
          {branch.address}
        </p>
        <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-400">
          {branch.description}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(branch.services ?? []).map((service) => (
            <span
              key={service}
              className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300"
            >
              {service}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 border-t border-gray-100 pt-4 dark:border-gray-800">
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-600 dark:text-gray-400">
          {branch.hours ? (
            <span className="flex items-center gap-2">
              <Clock3 size={15} className="text-accent" />
              {branch.hours}
            </span>
          ) : (
            <span />
          )}
          {branch.rating && (
            <span className="flex items-center gap-1 font-semibold text-gray-900 dark:text-white">
              <Star size={15} fill="currentColor" className="text-yellow-500" />
              {branch.rating}
              {branch.reviews ? ` (${branch.reviews})` : ""}
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {phoneUrl && (
            <a
              href={phoneUrl}
              className="rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-primaryDark"
            >
              Call
            </a>
          )}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-primary/10 px-3.5 py-2 text-sm font-semibold text-primary transition hover:bg-primary/20 dark:text-primaryLight"
          >
            WhatsApp
          </a>
          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-gray-100 px-3.5 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            Directions
          </a>
        </div>

        <Link
          href={`/branches/${branch.slug}`}
          className="mt-3 flex items-center justify-between rounded-xl border border-primary px-4 py-2.5 text-sm font-bold text-primary transition hover:bg-primary hover:text-white dark:text-primaryLight dark:hover:text-white"
        >
          View Branch <ArrowRight size={16} />
        </Link>
      </div>
    </motion.article>
  );
}

export default function BranchesSection() {
  const [category, setCategory] =
    useState<(typeof categoryFilters)[number]>("All");
  const [state, setState] = useState<StateFilter>("All");
  const [query, setQuery] = useState("");

  const filteredBranches = useMemo(
    () =>
      branches.filter(
        (branch) =>
          (category === "All" || branch.category === category) &&
          (state === "All" || branch.state === state) &&
          `${branch.name} ${branch.address}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [category, state, query],
  );

  return (
    <section
      id="branches"
      className="scroll-mt-28 bg-gray-50 py-16 dark:bg-dark-surface"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-bold uppercase tracking-widest text-accent">
            Aba · Umuahia · Port Harcourt
          </p>
          <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Visit a JOVIT branch near you
          </h2>
          <p className="mt-4 text-lg leading-8 text-gray-600 dark:text-gray-400">
            Supermarkets, fast food, restaurants, a mall and hotels across Abia
            and Rivers States. Shop online, or come see us in person.
          </p>
        </motion.div>

        <div className="mt-8 flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {categoryFilters.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  category === item
                    ? "border-primary bg-primary text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:border-primary hover:text-primary dark:border-gray-700 dark:bg-dark-elevated dark:text-gray-300"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex gap-2">
              {stateFilters.map((item) => (
                <button
                  key={item}
                  onClick={() => setState(item)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    state === item
                      ? "border-accent bg-accent text-white"
                      : "border-gray-200 bg-white text-gray-700 hover:border-accent hover:text-accent dark:border-gray-700 dark:bg-dark-elevated dark:text-gray-300"
                  }`}
                >
                  {item === "All" ? "All states" : item}
                </button>
              ))}
            </div>
            <label className="flex flex-1 items-center gap-3 rounded-full border border-gray-200 bg-white px-4 py-2.5 focus-within:ring-2 focus-within:ring-primary/40 dark:border-gray-700 dark:bg-dark-elevated">
              <Search size={18} className="text-gray-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by branch name or area"
                className="w-full bg-transparent text-sm text-gray-900 placeholder-gray-400 outline-none dark:text-white"
              />
            </label>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredBranches.map((branch, index) => (
            <BranchCard key={branch.slug} branch={branch} index={index} />
          ))}
        </div>

        {filteredBranches.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center dark:border-gray-700 dark:bg-dark-elevated">
            <Search className="mx-auto text-accent" size={32} />
            <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
              No branches match that search
            </h3>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Try another area or clear one of the filters.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
