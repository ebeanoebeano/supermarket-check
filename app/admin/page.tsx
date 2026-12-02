/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";
import {
  CreditCard,
  Package,
  ShoppingCart,
  Users,
  TrendingUp,
  TrendingDown,
  Activity,
  Calendar,
  Filter,
} from "lucide-react";

// ────────────────────────────────────────────────
// Reusable container/item variants (unchanged)
// ────────────────────────────────────────────────
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 },
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalUsers: 0,
    totalProducts: 0,
  });

  const [growthRates, setGrowthRates] = useState({
    orders: 0,
    revenue: 0,
    users: 0,
    products: 0,
  });

  const [monthlySales, setMonthlySales] = useState<any[]>([]);
  const [activityData, setActivityData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // 1. Fetch orders
        const ordersRes = await fetch("/api/admin/orders?limit=1000");
        const ordersData = await ordersRes.json();

        // 2. Fetch users count
        const usersRes = await fetch("/api/admin/users?limit=1");
        const usersData = await usersRes.json();

        // 3. Fetch products count
        const productsRes = await fetch("/api/admin/items?limit=1");
        const productsData = await productsRes.json();

        if (!ordersRes.ok || !usersRes.ok || !productsRes.ok) {
          throw new Error("Failed to load dashboard data");
        }

        const orders = ordersData.orders || [];
        const totalOrders = ordersData.pagination?.total || orders.length;
        const totalRevenue = orders.reduce(
          (sum: number, o: any) =>
            o.payment?.status === "paid" ? sum + (o.total || 0) : sum,
          0,
        );

        const totalUsers = usersData.pagination?.total || 0;
        const totalProducts = productsData.pagination?.total || 0;

        // Monthly sales grouping
        const monthlyMap = new Map<
          string,
          { sales: number; revenue: number; orders: number }
        >();

        orders.forEach((order: any) => {
          const date = new Date(order.createdAt);
          const month = date.toLocaleString("default", { month: "short" });

          if (!monthlyMap.has(month)) {
            monthlyMap.set(month, { sales: 0, revenue: 0, orders: 0 });
          }

          const m = monthlyMap.get(month)!;
          m.orders += 1;
          if (order.payment?.status === "paid") {
            m.revenue += order.total || 0;
            m.sales += 1;
          }
        });

        const monthlySalesData = Array.from(monthlyMap.entries()).map(
          ([name, data]) => ({
            name,
            sales: data.sales,
            revenue: data.revenue,
            orders: data.orders,
          }),
        );

        const monthOrder = [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ];
        monthlySalesData.sort(
          (a, b) => monthOrder.indexOf(a.name) - monthOrder.indexOf(b.name),
        );

        // Recent activity (last 6 days)
        const activityMap = new Map<string, number>();
        const today = new Date();
        for (let i = 0; i < 6; i++) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          const key = d.toISOString().split("T")[0];
          activityMap.set(key, 0);
        }

        orders.forEach((order: any) => {
          const dateKey = new Date(order.createdAt).toISOString().split("T")[0];
          if (activityMap.has(dateKey)) {
            activityMap.set(dateKey, activityMap.get(dateKey)! + 1);
          }
        });

        const activityChartData = Array.from(activityMap.entries())
          .reverse()
          .map(([date, value]) => ({
            name: new Date(date).toLocaleDateString("en-US", {
              weekday: "short",
            }),
            value,
          }));

        // Growth rates (placeholders – improve later with real comparison)
        const growthOrders = 12.5;
        const growthRevenue = 8.3;
        const growthUsers = -3.2;
        const growthProducts = 15.7;

        setStats({
          totalOrders,
          totalRevenue,
          totalUsers,
          totalProducts,
        });

        setGrowthRates({
          orders: growthOrders,
          revenue: growthRevenue,
          users: growthUsers,
          products: growthProducts,
        });

        setMonthlySales(monthlySalesData);
        setActivityData(activityChartData);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingCart,
      growth: growthRates.orders,
      color: "text-blue-600", // ← fixed: solid color
      bgColor: "from-blue-500/10 to-blue-600/10",
      iconBg: "bg-blue-500/20",
    },
    {
      title: "Total Revenue",
      value: `₦${stats.totalRevenue.toLocaleString()}`,
      icon: CreditCard,
      growth: growthRates.revenue,
      color: "text-green-600", // ← fixed
      bgColor: "from-green-500/10 to-emerald-600/10",
      iconBg: "bg-green-500/20",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      growth: growthRates.users,
      color: "text-purple-600", // ← fixed
      bgColor: "from-purple-500/10 to-purple-600/10",
      iconBg: "bg-purple-500/20",
    },
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      growth: growthRates.products,
      color: "text-orange-600", // ← fixed
      bgColor: "from-orange-500/10 to-orange-600/10",
      iconBg: "bg-orange-500/20",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primaryDark bg-clip-text text-transparent">
            Dashboard Overview
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {`Welcome back! Here's what's happening today.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated hover:border-primary dark:hover:border-primary transition-all shadow-sm"
          >
            <Calendar size={18} />
            <span className="text-sm font-medium">Last 30 days</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-primary to-primaryDark text-white shadow-lg shadow-primary/30 hover:shadow-xl transition-all"
          >
            <Filter size={18} />
            <span className="text-sm font-medium">Filter</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6"
      >
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            variants={item}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl blur-xl -z-10 from-primary/20 to-primaryDark/20" />
            <div className="relative p-6 rounded-2xl shadow-lg bg-white dark:bg-dark-surface border border-gray-100 dark:border-dark-elevated hover:border-primary/30 dark:hover:border-primary/30 transition-all overflow-hidden">
              <div
                className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.bgColor} rounded-full blur-3xl -z-10 opacity-50`}
              />

              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    {stat.title}
                  </p>
                  <motion.p
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.3, type: "spring" }}
                    className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white"
                  >
                    {loading ? "..." : stat.value}
                  </motion.p>
                </div>
                <motion.div
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.5 }}
                  className={`p-3 rounded-xl ${stat.iconBg}`}
                >
                  {/* Fixed icon rendering */}
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </motion.div>
              </div>

              <div className="flex items-center gap-2">
                {stat.growth >= 0 ? (
                  <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400">
                    <TrendingUp size={14} />
                    <span className="text-xs font-semibold">
                      {stat.growth}%
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400">
                    <TrendingDown size={14} />
                    <span className="text-xs font-semibold">
                      {Math.abs(stat.growth)}%
                    </span>
                  </div>
                )}
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  vs last month
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Rest of your dashboard (charts) remains unchanged */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 p-6 rounded-2xl shadow-lg bg-white dark:bg-dark-surface border border-gray-100 dark:border-dark-elevated"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Sales Overview
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Monthly sales performance
              </p>
            </div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="p-2 rounded-lg bg-primary/10 text-primary"
            >
              <Activity size={20} />
            </motion.div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlySales.length ? monthlySales : []}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E5E7EB"
                className="dark:stroke-gray-700"
              />
              <XAxis
                dataKey="name"
                stroke="#9CA3AF"
                style={{ fontSize: "12px" }}
              />
              <YAxis stroke="#9CA3AF" style={{ fontSize: "12px" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1F2937",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue (₦)"
                stroke="#6366F1"
                strokeWidth={3}
                fill="url(#colorSales)"
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Activity Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="p-6 rounded-2xl shadow-lg bg-gradient-to-br from-primary/10 via-primaryLight/10 to-primaryDark/10 dark:from-primary/5 dark:via-primaryLight/5 dark:to-primaryDark/5 border border-primary/20 dark:border-primary/10"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Activity
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Recent order trends
              </p>
            </div>
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.3 }}
              className="p-2 rounded-lg bg-primary text-white"
            >
              <TrendingUp size={20} />
            </motion.div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={activityData.length ? activityData : []}>
              <Line
                type="monotone"
                dataKey="value"
                stroke="#6366F1"
                strokeWidth={3}
                dot={{ fill: "#6366F1", r: 5 }}
                activeDot={{ r: 7 }}
                animationDuration={1000}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-6 space-y-3">
            <motion.div
              whileHover={{ x: 5 }}
              className="flex items-center justify-between p-3 rounded-lg bg-white dark:bg-dark-surface"
            >
              <span className="text-sm font-medium">Peak Day</span>
              <span className="text-sm font-bold text-primary">
                {activityData.length
                  ? Math.max(...activityData.map((d: any) => d.value))
                  : 0}{" "}
                orders
              </span>
            </motion.div>
            <motion.div
              whileHover={{ x: 5 }}
              className="flex items-center justify-between p-3 rounded-lg bg-white dark:bg-dark-surface"
            >
              <span className="text-sm font-medium">Avg. Daily</span>
              <span className="text-sm font-bold text-primary">
                {activityData.length
                  ? Math.round(
                      activityData.reduce(
                        (sum: number, d: any) => sum + d.value,
                        0,
                      ) / activityData.length,
                    )
                  : 0}{" "}
                orders
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Revenue & Orders Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="p-6 rounded-2xl shadow-lg bg-white dark:bg-dark-surface border border-gray-100 dark:border-dark-elevated"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Revenue & Orders
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Combined performance metrics
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Revenue
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primaryDark" />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Orders
              </span>
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlySales.length ? monthlySales : []}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E5E7EB"
              className="dark:stroke-gray-700"
            />
            <XAxis
              dataKey="name"
              stroke="#9CA3AF"
              style={{ fontSize: "12px" }}
            />
            <YAxis stroke="#9CA3AF" style={{ fontSize: "12px" }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1F2937",
                border: "none",
                borderRadius: "8px",
                color: "#fff",
              }}
            />
            <Bar
              dataKey="revenue"
              name="Revenue (₦)"
              fill="#6366F1"
              radius={[8, 8, 0, 0]}
              animationDuration={1000}
            />
            <Bar
              dataKey="orders"
              name="Orders"
              fill="#8B5CF6"
              radius={[8, 8, 0, 0]}
              animationDuration={1000}
            />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
