import { Users, Search, Plus, Mail, Phone, MapPin, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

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
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    status: "active",
  });
  const { toast } = useToast();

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

  // Add supplier mutation
  const addSupplierMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return await apiRequest("POST", "/api/manufacturer/suppliers", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/manufacturer/suppliers"] });
      setDialogOpen(false);
      setFormData({ name: "", email: "", phone: "", location: "", status: "active" });
      toast({ title: "Success", description: "Supplier added successfully!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add supplier", variant: "destructive" });
    },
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
          onClick={() => setDialogOpen(true)}
          className="zoom-pop"
          size="sm"
          data-testid="button-add-supplier"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Supplier
        </Button>
      </motion.div>

      {/* Add Supplier Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="glowing-text">Add New Supplier</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Name</label>
              <Input
                placeholder="Supplier name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="zoom-pop"
                data-testid="input-supplier-name"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Email ID</label>
              <Input
                placeholder="supplier@example.com"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="zoom-pop"
                data-testid="input-supplier-email"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Phone</label>
              <Input
                placeholder="+1 (555) 000-0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="zoom-pop"
                data-testid="input-supplier-phone"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Location</label>
              <Input
                placeholder="City, Country"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="zoom-pop"
                data-testid="input-supplier-location"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full zoom-pop px-3 py-1.5 text-sm border border-input rounded-md bg-background text-foreground"
                data-testid="select-supplier-status"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => addSupplierMutation.mutate(formData)}
                className="zoom-pop flex-1"
                disabled={addSupplierMutation.isPending || !formData.name || !formData.email}
                data-testid="button-submit-supplier"
              >
                {addSupplierMutation.isPending ? "Adding..." : "Add Supplier"}
              </Button>
              <Button
                onClick={() => setDialogOpen(false)}
                variant="outline"
                className="zoom-pop flex-1"
                data-testid="button-cancel-supplier"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </motion.div>

      {/* Suppliers Table */}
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
        <motion.div variants={itemVariants}>
          <Card className="glowing-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left font-semibold glowing-text">Sl.No.</th>
                    <th className="px-4 py-3 text-left font-semibold glowing-text">Name</th>
                    <th className="px-4 py-3 text-left font-semibold glowing-text">Email ID</th>
                    <th className="px-4 py-3 text-left font-semibold glowing-text">Phone</th>
                    <th className="px-4 py-3 text-left font-semibold glowing-text">Location</th>
                    <th className="px-4 py-3 text-center font-semibold glowing-text">Status</th>
                    <th className="px-4 py-3 text-center font-semibold glowing-text">Products</th>
                    <th className="px-4 py-3 text-center font-semibold glowing-text">Orders</th>
                    <th className="px-4 py-3 text-center font-semibold glowing-text">Rating</th>
                    <th className="px-4 py-3 text-center font-semibold glowing-text">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSuppliers.map((supplier, index) => (
                    <tr
                      key={supplier.id}
                      className="border-b border-border hover:bg-muted/30 transition-colors"
                      data-testid={`row-supplier-${supplier.id}`}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-gold-500 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-xs">
                              {supplier.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span className="font-medium truncate">{supplier.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground truncate">
                        {supplier.email}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {supplier.phone || "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {supplier.location || "—"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge
                          variant={supplier.status === "active" ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {supplier.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center font-semibold glowing-text">
                        {supplier.productsSupplied}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold glowing-text">
                        {supplier.totalOrders}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold glowing-text">
                        {supplier.rating}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="zoom-pop text-xs h-7"
                          data-testid={`button-view-supplier-${supplier.id}`}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
