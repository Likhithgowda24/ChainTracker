import { Users, Search, Plus, Mail, Phone, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

interface Supplier {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  status: "active" | "inactive";
  productsSupplied: number;
  totalOrders: number;
  rating: number;
}

export default function Suppliers() {
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch suppliers with aggressive polling for real-time updates
  const { data: suppliers = [], isLoading } = useQuery<Supplier[]>({
    queryKey: ["/api/manufacturer/suppliers"],
    refetchInterval: 2000,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 1,
    enabled: true,
  });

  const filteredSuppliers = suppliers.filter((supplier) =>
    supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    supplier.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        <h1 className="text-3xl font-bold glowing-text">Suppliers</h1>
        <p className="text-sm text-muted-foreground">
          Manage and monitor your supplier network
        </p>
      </motion.div>

      {/* Search and Actions */}
      <motion.div variants={itemVariants} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search suppliers by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 zoom-pop text-sm h-9"
            data-testid="input-search-suppliers"
          />
        </div>
        <Button
          className="zoom-pop"
          size="sm"
          data-testid="button-add-supplier"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Supplier
        </Button>
      </motion.div>

      {/* Suppliers Grid */}
      {isLoading ? (
        <motion.div variants={itemVariants} className="text-center py-8">
          <p className="text-muted-foreground">Loading suppliers...</p>
        </motion.div>
      ) : filteredSuppliers.length === 0 ? (
        <motion.div variants={itemVariants} className="text-center py-8">
          <p className="text-muted-foreground">
            {searchQuery ? "No suppliers found matching your search." : "No suppliers added yet."}
          </p>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredSuppliers.map((supplier) => (
            <motion.div key={supplier.id} variants={itemVariants}>
              <Card className="p-4 glowing-border h-full flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-gold-500 flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {supplier.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm glowing-text truncate">
                        {supplier.name}
                      </h3>
                      <Badge
                        variant={supplier.status === "active" ? "default" : "secondary"}
                        className="text-xs mt-1"
                      >
                        {supplier.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-muted-foreground flex-1">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3 h-3" />
                    <span className="truncate">{supplier.email}</span>
                  </div>
                  {supplier.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3 h-3" />
                      <span>{supplier.phone}</span>
                    </div>
                  )}
                  {supplier.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3" />
                      <span>{supplier.location}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 py-3 border-t border-border mt-3">
                  <div className="text-center">
                    <div className="font-bold text-sm glowing-text">
                      {supplier.productsSupplied}
                    </div>
                    <div className="text-xs text-muted-foreground">Products</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-sm glowing-text">
                      {supplier.totalOrders}
                    </div>
                    <div className="text-xs text-muted-foreground">Orders</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-sm glowing-text">
                      {supplier.rating}
                    </div>
                    <div className="text-xs text-muted-foreground">Rating</div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full zoom-pop mt-3"
                  data-testid={`button-view-supplier-${supplier.id}`}
                >
                  View Details
                </Button>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
