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
  ShoppingBag,
  Heart,
  MessageSquare,
  Activity,
  Calendar,
} from "lucide-react";
import { useSession } from "next-auth/react";

// ────────────────────────────────────────────────
// Reusable variants (unchanged)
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

export default function UserDashboardOverview() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    wishlistCount: 0,
    openTickets: 0,
  });

  const [monthlyOrders, setMonthlyOrders] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { data: session } = useSession();

  const userName = session?.user?.name ?? "Guest";

  useEffect(() => {
    const fetchUserDashboardData = async () => {
      setLoading(true);
      try {
        // 1. Fetch my orders
        const ordersRes = await fetch("/api/orders"); // ← your user-facing endpoint
        const ordersData = await ordersRes.json();

        // 2. Fetch wishlist
        const wishlistRes = await fetch("/api/user/wishlist");
        const wishlistData = await wishlistRes.json();

        // 3. Fetch my tickets
        const ticketsRes = await fetch("/api/user/tickets");
        const ticketsData = await ticketsRes.json();

        if (!ordersRes.ok || !wishlistRes.ok || !ticketsRes.ok) {
          throw new Error("Failed to load dashboard data");
        }

        const orders = ordersData || []; // adjust based on your response shape
        const totalOrders = orders.length;
        const totalSpent = orders.reduce(
          (sum: number, o: any) =>
            o.payment?.status === "paid" ? sum + (o.total || 0) : sum,
          0,
        );

        const wishlistCount = wishlistData?.length || 0;
        const openTickets =
          ticketsData?.filter((t: any) => t.status !== "closed")?.length || 0;

        // Monthly orders grouping (personal)
        const monthlyMap = new Map<string, { orders: number; spent: number }>();

        orders.forEach((order: any) => {
          const date = new Date(order.createdAt);
          const month = date.toLocaleString("default", { month: "short" });

          if (!monthlyMap.has(month)) {
            monthlyMap.set(month, { orders: 0, spent: 0 });
          }

          const m = monthlyMap.get(month)!;
          m.orders += 1;
          if (order.payment?.status === "paid") {
            m.spent += order.total || 0;
          }
        });

        const monthlyData = Array.from(monthlyMap.entries()).map(
          ([name, data]) => ({
            name,
            orders: data.orders,
            spent: data.spent,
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
        monthlyData.sort(
          (a, b) => monthOrder.indexOf(a.name) - monthOrder.indexOf(b.name),
        );

        // Recent activity — last 6 days order count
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

        setStats({
          totalOrders,
          totalSpent,
          wishlistCount,
          openTickets,
        });

        setMonthlyOrders(monthlyData);
        setRecentActivity(activityChartData);
      } catch (err) {
        console.error("User dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserDashboardData();
  }, []);

  const statCards = [
    {
      title: "My Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "text-blue-600",
      bgColor: "from-blue-500/10 to-blue-600/10",
      iconBg: "bg-blue-500/20",
    },
    {
      title: "Total Spent",
      value: `₦${stats.totalSpent.toLocaleString()}`,
      icon: CreditCard,
      color: "text-green-600",
      bgColor: "from-green-500/10 to-emerald-600/10",
      iconBg: "bg-green-500/20",
    },
    {
      title: "Wishlist Items",
      value: stats.wishlistCount,
      icon: Heart,
      color: "text-red-600",
      bgColor: "from-red-500/10 to-rose-600/10",
      iconBg: "bg-red-500/20",
    },
    {
      title: "Open Tickets",
      value: stats.openTickets,
      icon: MessageSquare,
      color: "text-purple-600",
      bgColor: "from-purple-500/10 to-purple-600/10",
      iconBg: "bg-purple-500/20",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header – more personal */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-primaryDark bg-clip-text text-transparent">
            Welcome back, {userName}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {`Here's a quick look at your account activity.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-elevated hover:border-primary dark:hover:border-primary transition-all shadow-sm"
          >
            <Calendar size={18} />
            <span className="text-sm font-medium">This Year</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Stats Cards – user-focused */}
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
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </motion.div>
              </div>

              {/* Removed growth % for user dashboard – feels less natural */}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts – personal context */}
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
                Your Orders Timeline
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Orders placed per month
              </p>
            </div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="p-2 rounded-lg bg-primary/10 text-primary"
            >
              <Package size={20} />
            </motion.div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyOrders.length ? monthlyOrders : []}>
              <defs>
                <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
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
                dataKey="orders"
                name="Orders"
                stroke="#6366F1"
                strokeWidth={3}
                fill="url(#colorOrders)"
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent activity – personal */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="p-6 rounded-2xl shadow-lg bg-gradient-to-br from-primary/10 via-primaryLight/10 to-primaryDark/10 dark:from-primary/5 dark:via-primaryLight/5 dark:to-primaryDark/5 border border-primary/20 dark:border-primary/10"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Recent Activity
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Orders in the last week
              </p>
            </div>
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.3 }}
              className="p-2 rounded-lg bg-primary text-white"
            >
              <Activity size={20} />
            </motion.div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={recentActivity.length ? recentActivity : []}>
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
        </motion.div>
      </div>

      {/* Optional: can keep or remove the combined bar chart – here shown simplified */}
      {monthlyOrders.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="p-6 rounded-2xl shadow-lg bg-white dark:bg-dark-surface border border-gray-100 dark:border-dark-elevated"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Orders & Spending
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyOrders}>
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
                dataKey="orders"
                name="Orders"
                fill="#6366F1"
                radius={[8, 8, 0, 0]}
              />
              <Bar
                dataKey="spent"
                name="Spent (₦)"
                fill="#10B981"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}
