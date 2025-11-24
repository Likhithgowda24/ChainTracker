import { Package, TrendingUp, Users, Factory, Plus, Search } from "lucide-react";
import { QuickStatsCard } from "@/components/QuickStatsCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";

interface SupplierStats {
  totalInventory: number;
  availableItems: number;
  lowStockItems: number;
  activeManufacturers: number;
  pendingOrders: number;
  completedDeliveries: number;
  suppliesTotalRevenue: number;
  averageDeliveryTime: number;
  topProducts: Array<{ name: string; units: number }>;
  topManufacturers: Array<{ name: string; orders: number }>;
}

export default function SupplierDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();

  // Fetch live stats with aggressive polling for real-time updates
  const { data: liveStats, isLoading: statsLoading } = useQuery<SupplierStats>({
    queryKey: ["/api/supplier/stats"],
    refetchInterval: 2000, // Poll every 2 seconds for live updates
    staleTime: 0, // Consider data stale immediately
    gcTime: 0, // Don't cache data
    refetchOnWindowFocus: true, // Refetch when window gains focus
    refetchOnReconnect: true, // Refetch when reconnecting to network
    retry: 1, // Retry once on failure
    enabled: true, // Always enabled
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: "easeInOut",
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3, ease: "easeOut" },
    },
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-6"
    >
      {/* Page Title */}
      <motion.div variants={itemVariants} className="space-y-1">
        <h1 className="text-3xl font-bold glowing-text">Supplier Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Manage your inventory, track orders, and monitor supply chain metrics
        </p>
      </motion.div>

      {/* Search Bar */}
      <motion.div variants={itemVariants} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search products, manufacturers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 zoom-pop text-sm h-9"
            data-testid="input-search"
          />
        </div>
        <Button
          onClick={() => setLocation("/add-product")}
          className="zoom-pop"
          size="sm"
          data-testid="button-add-inventory"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Inventory
        </Button>
      </motion.div>

      {/* Key Metrics Grid */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <motion.div variants={itemVariants}>
          <QuickStatsCard
            title="Total Inventory"
            value={liveStats?.totalInventory || 0}
            icon={Package}
            trend={5}
            isLoading={statsLoading}
            onClick={() => {}}
            data-testid="card-total-inventory"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <QuickStatsCard
            title="Available Items"
            value={liveStats?.availableItems || 0}
            icon={Package}
            trend={8}
            isLoading={statsLoading}
            onClick={() => {}}
            data-testid="card-available-items"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <QuickStatsCard
            title="Active Manufacturers"
            value={liveStats?.activeManufacturers || 0}
            icon={Users}
            trend={3}
            isLoading={statsLoading}
            onClick={() => {}}
            data-testid="card-active-manufacturers"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <QuickStatsCard
            title="Pending Orders"
            value={liveStats?.pendingOrders || 0}
            icon={TrendingUp}
            trend={2}
            isLoading={statsLoading}
            onClick={() => {}}
            data-testid="card-pending-orders"
          />
        </motion.div>
      </motion.div>

      {/* Secondary Metrics */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <motion.div variants={itemVariants}>
          <QuickStatsCard
            title="Completed Deliveries"
            value={liveStats?.completedDeliveries || 0}
            icon={Package}
            trend={12}
            isLoading={statsLoading}
            onClick={() => {}}
            data-testid="card-completed-deliveries"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <QuickStatsCard
            title="Avg Delivery Time"
            value={`${liveStats?.averageDeliveryTime || 0}h`}
            icon={TrendingUp}
            trend={-5}
            isLoading={statsLoading}
            onClick={() => {}}
            data-testid="card-avg-delivery"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <QuickStatsCard
            title="Total Revenue"
            value={`$${(liveStats?.suppliesTotalRevenue || 0).toLocaleString()}`}
            icon={TrendingUp}
            trend={15}
            isLoading={statsLoading}
            onClick={() => {}}
            data-testid="card-revenue"
          />
        </motion.div>
      </motion.div>

      {/* Top Products and Manufacturers */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        {/* Top Products */}
        <motion.div variants={itemVariants}>
          <Card className="p-4 glowing-border">
            <h3 className="font-semibold text-sm glowing-text mb-4 flex items-center gap-2">
              <Package className="w-4 h-4" />
              Top Products
            </h3>
            <div className="space-y-3">
              {(liveStats?.topProducts || []).slice(0, 5).map((product, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{product.name}</span>
                  <span className="font-semibold">{product.units} units</span>
                </div>
              ))}
              {(!liveStats?.topProducts || liveStats.topProducts.length === 0) && (
                <p className="text-xs text-muted-foreground">No data available</p>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Top Manufacturers */}
        <motion.div variants={itemVariants}>
          <Card className="p-4 glowing-border">
            <h3 className="font-semibold text-sm glowing-text mb-4 flex items-center gap-2">
              <Factory className="w-4 h-4" />
              Top Manufacturers
            </h3>
            <div className="space-y-3">
              {(liveStats?.topManufacturers || []).slice(0, 5).map((mfg, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{mfg.name}</span>
                  <span className="font-semibold">{mfg.orders} orders</span>
                </div>
              ))}
              {(!liveStats?.topManufacturers || liveStats.topManufacturers.length === 0) && (
                <p className="text-xs text-muted-foreground">No data available</p>
              )}
            </div>
          </Card>
        </motion.div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <Button
          onClick={() => setLocation("/my-products")}
          variant="outline"
          className="zoom-pop"
          size="sm"
          data-testid="button-inventory"
        >
          <Package className="w-4 h-4 mr-2" />
          Manage Inventory
        </Button>
        <Button
          onClick={() => setLocation("/order")}
          variant="outline"
          className="zoom-pop"
          size="sm"
          data-testid="button-orders"
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          View Orders
        </Button>
        <Button
          onClick={() => setLocation("/analytics")}
          variant="outline"
          className="zoom-pop"
          size="sm"
          data-testid="button-analytics"
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          Analytics
        </Button>
      </motion.div>
    </motion.div>
  );
}
