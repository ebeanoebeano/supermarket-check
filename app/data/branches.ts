export type BranchCategory = "Supermarket" | "Fast Food" | "Restaurant" | "Hotel" | "Mall";

export type Branch = {
  slug: string;
  name: string;
  category: BranchCategory;
  address: string;
  state: "Abia" | "Rivers";
  phone?: string;
  hours: string;
  rating?: number;
  reviews?: number;
  description: string;
  services: string[];
  tag?: string;
  externalSite?: string;
};

export const branches: Branch[] = [
  {
    slug: "jovit-supermarket-umuahia",
    name: "JOVIT Supermarket Umuahia",
    category: "Supermarket",
    address: "Ogurube Layout, Umuahia, Abia",
    state: "Abia",
    phone: "0816 610 3926",
    hours: "7 AM - 10 PM",
    rating: 4.5,
    description: "Fresh groceries, household essentials and everyday items at affordable prices, open 7 days a week.",
    services: ["Takeout", "Delivery"],
  },
  {
    slug: "jovit-mall-aba",
    name: "JOVIT Mall Aba",
    category: "Mall",
    address: "Aba N Rd, Aba, Abia",
    state: "Abia",
    phone: "0701 023 9268",
    hours: "9 AM - 9 PM",
    rating: 4.2,
    description: "Modern shopping destination with retail stores, fashion outlets, electronics, food courts and more under one roof.",
    services: ["Dine-in", "Takeout", "Delivery"],
  },
  {
    slug: "harriet-suites-umuahia",
    name: "Harriet Suites Umuahia",
    category: "Hotel",
    address: "1 Macaulay St, Umu Obasi, Umuahia, Abia",
    state: "Abia",
    phone: "0813 051 6516",
    hours: "Open 24 hours",
    rating: 4,
    description: "Premium rooms, modern amenities and warm Nigerian hospitality.",
    services: ["Dine-in", "Takeout"],
    externalSite: "https://harriet-suite.web.app/",
  },
  {
    slug: "jovit-restaurant-ozuoba",
    name: "JOVIT Restaurant Ozuoba P.H",
    category: "Restaurant",
    address: "Ozuoba, Port Harcourt, Rivers",
    state: "Rivers",
    hours: "8 AM - 10 PM",
    description: "Nigerian and continental dishes prepared for good food moments.",
    services: ["Dine-in", "Takeout", "Delivery"],
    tag: "New",
  },
  {
    slug: "jovit-fast-food-supermarket-umuahia",
    name: "JOVIT Fast Food and Supermarket Umuahia",
    category: "Fast Food",
    address: "BCA Road, Umuahia, Abia",
    state: "Abia",
    phone: "0703 088 9860",
    hours: "8 AM - 10 PM",
    rating: 3.9,
    reviews: 387,
    description: "Jollof rice, fried chicken, pizza and shawarma alongside everyday shopping essentials.",
    services: ["Dine-in", "Takeout", "Delivery"],
  },
  {
    slug: "jovit-suites-umuahia",
    name: "JOVIT Suites Umuahia",
    category: "Restaurant",
    address: "184 Mgbouba/Nta Road, Rivers",
    state: "Rivers",
    phone: "0245 930 117", // VERIFY WITH CLIENT
    hours: "8 AM - 10 PM",
    rating: 3.7,
    reviews: 113,
    description: "Dining plus a full mart for convenient meals and everyday shopping.",
    services: ["Dine-in", "Drive-through", "Delivery"],
  },
  {
    slug: "jovit-fast-food-ph-airport-road",
    name: "JOVIT Fast Food P.H Airport Road",
    category: "Fast Food",
    address: "Refinery Road Junction, Alesa-Eleme, Rivers",
    state: "Rivers",
    hours: "8 AM - 9 PM",
    description: "Quick, satisfying meals for Port Harcourt commuters and families.",
    services: ["Takeout"],
  },
  {
    slug: "jovit-supermarket-ph-obi-akpo",
    name: "JOVIT Supermarket P.H Obi Akpo",
    category: "Supermarket",
    address: "49 Rumuekini/Aluu Road, Rivers",
    state: "Rivers",
    hours: "7 AM - 9 PM",
    rating: 5,
    description: "Fresh groceries and household essentials, open daily.",
    services: ["Takeout", "Delivery"],
  },
  {
    slug: "wissecastle-hotel-umuahia",
    name: "Wissecastle Hotel Umuahia",
    category: "Hotel",
    address: "Umuahia, Abia",
    state: "Abia",
    hours: "7 AM - 9 PM",
    description: "Premium rooms and modern amenities for a comfortable stay.",
    services: ["Dine-in"],
    tag: "New",
  },
];

export type Promotion = { title: string; text: string; branch: string; expiryDate: string };

export const promotions: Promotion[] = [];

export const categoryFilters: Array<"All" | BranchCategory> = ["All", "Supermarket", "Fast Food", "Restaurant", "Hotel", "Mall"];
