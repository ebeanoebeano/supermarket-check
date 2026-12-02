"use client";

import Image from "next/image";
import Link from "next/link";

const SingleBrand = () => {
  return (
    <div className="w-full pt-0 pb-2 md:py-0 bg-gradient-to-b from-secondary to-white dark:from-dark-surface dark:to-dark">
      <Link
        href="/brand/charlotte-tilbury"
        className="group mx-auto block overflow-hidden"
      >
        <Image
          src="https://images.unsplash.com/photo-1607748862156-7c548e7e98f4?w=1600&q=85"
          alt="Charlotte Tilbury — Luxury Beauty Collection"
          width={1600}
          height={600}
          className="w-[90vw] md:w-[90vw] h-[35vh] md:h-[70vh] object-cover transition-transform duration-700 group-hover:scale-95 mx-auto rounded-xl"
          priority={false}
          quality={85}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      </Link>
    </div>
  );
};

export default SingleBrand;
