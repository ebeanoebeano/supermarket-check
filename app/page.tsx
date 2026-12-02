"use client";
import { motion } from "framer-motion";
import Categories from "./components/Homepage/Categories";
import Navbar from "./components/Homepage/Navbar";
import WelcomeSlider from "./components/Homepage/WelcomeSlider";
import Featured from "./components/Homepage/Featured";
import LatestProducts from "./components/Homepage/LatestProducts";
import TrendingBeauty from "./components/Homepage/HomeAppliances";
import PromoAd from "./components/Homepage/PromoAd";
import Footer from "./components/Homepage/Footer";
import Brands from "./components/Homepage/Brands";
import FeaturedProductSpotlight from "./components/Homepage/FeaturedProduct";
import BrandOptions from "./components/Homepage/BrandOptions";
import SingleBrand from "./components/Homepage/SingleBrand";
import BranchesSection from "./components/Homepage/BranchesSection";

export default function Home() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="dark:bg-dark"
    >
      <Navbar />
      <WelcomeSlider />
      <Brands />
      <FeaturedProductSpotlight />
      <Categories />
      <BrandOptions />
      <Featured />
      <SingleBrand />
      <LatestProducts />
      <PromoAd />
      <TrendingBeauty />
      <BranchesSection />
      <Footer />
    </motion.div>
  );
}
