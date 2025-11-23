import { Package, TrendingUp, Users, Factory, Plus, Search } from "lucide-react";
import { QuickStatsCard } from "@/components/QuickStatsCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useState } from "react";

export default function ManufacturerDashboard() {
  const [searchQuery, setSearchQuery] = useState("");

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
      transition: { duration: 0.4, ease: "easeOut" },
    },
  };

  const stats = [
    { 
      title: "Total Products", 
      value: "128", 
      icon: Package, 
      trend: { value: 15.3, isPositive: true },
    },
    { 
      title: "Active Orders", 
      value: "47", 
      icon: TrendingUp, 
      trend: { value: 8.2, isPositive: true },
    },
    { 
      title: "Total Retailers", 
      value: "34", 
      icon: Users, 
      trend: { value: 5.1, isPositive: true },
    },
    { 
      title: "Production Rate", 
      value: "94%", 
      icon: Factory, 
      trend: { value: 2.3, isPositive: true },
    },
  ];

  const recentProducts = [
    { id: 1, name: "Industrial Component A", sku: "MFG-001", quantity: 500, status: "In Production" },
    { id: 2, name: "Electronics Module B", sku: "MFG-002", quantity: 250, status: "Quality Check" },
    { id: 3, name: "Advanced Sensor C", sku: "MFG-003", quantity: 100, status: "Ready to Ship" },
    { id: 4, name: "Circuit Board D", sku: "MFG-004", quantity: 150, status: "Pending Orders" },
  ];

  const pendingOrders = [
    { id: "ORD-001", product: "Industrial Component A", retailer: "Tech Retail Co", quantity: 100, dueDate: "2025-12-15" },
    { id: "ORD-002", product: "Electronics Module B", retailer: "Global Supply", quantity: 75, dueDate: "2025-12-18" },
    { id: "ORD-003", product: "Advanced Sensor C", retailer: "Electronics Hub", quantity: 50, dueDate: "2025-12-20" },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Manufacturer Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your production and orders</p>
        </div>
        <Button className="gap-2 w-full md:w-auto" data-testid="button-create-product">
          <Plus className="w-4 h-4" />
          Add Product
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <QuickStatsCard key={index} {...stat} />
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products Section */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="text-xl font-semibold">Production Status</h2>
            <div className="relative flex-1 md:flex-none md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-products"
              />
            </div>
          </div>

          <div className="space-y-3">
            {recentProducts.map((product) => (
              <motion.div
                key={product.id}
                whileHover={{ scale: 1.01 }}
                className="p-4 border rounded-lg hover-elevate cursor-pointer hover:[animation:menu-zoom-glow_0.5s_ease-in-out] transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground">{product.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">SKU: {product.sku}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold text-primary">{product.quantity}</div>
                    <div className="text-xs px-2 py-1 rounded bg-secondary/50 text-secondary-foreground mt-1 w-fit ml-auto">
                      {product.status}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Pending Orders Sidebar */}
        <motion.div variants={itemVariants} className="space-y-4">
          <h2 className="text-xl font-semibold">Pending Orders</h2>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-4">
            {pendingOrders.map((order) => (
              <motion.div
                key={order.id}
                whileHover={{ scale: 1.02 }}
                className="hover:[animation:menu-zoom-glow_0.5s_ease-in-out] hover:[box-shadow:0_0_15px_rgba(147,51,234,0.6),0_0_25px_rgba(245,158,11,0.4)] transition-all duration-300"
              >
                <Card className="p-3 cursor-pointer hover-elevate">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <Package className="w-4 h-4 text-primary" />
                      </div>
                      <span className="font-medium text-sm">{order.id}</span>
                    </div>
                    <div className="text-xs space-y-1">
                      <p className="text-muted-foreground">{order.product}</p>
                      <p className="text-foreground font-medium">{order.retailer}</p>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-primary font-semibold">Qty: {order.quantity}</span>
                        <span className="text-xs text-muted-foreground">{order.dueDate}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
