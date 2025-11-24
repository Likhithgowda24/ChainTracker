import { Factory, Plus, Trash2, Mail, Phone, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

interface Manufacturer {
  id: string;
  username: string;
  email: string;
  phone?: string;
  company?: string;
  location?: string;
  address?: string;
  createdAt?: string;
  status?: string;
}

export default function Manufacturers() {
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch manufacturers
  const { data: manufacturers = [], isLoading } = useQuery<Manufacturer[]>({
    queryKey: ["/api/supplier/manufacturers"],
    refetchInterval: 2000,
    staleTime: 0,
    gcTime: 0,
  });

  const filteredManufacturers = manufacturers.filter(
    (mfg) =>
      mfg.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mfg.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.6, ease: "easeInOut", staggerChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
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
        <h1 className="text-3xl font-bold glowing-text">Manufacturers</h1>
        <p className="text-sm text-muted-foreground">
          View all manufacturers in the supply chain network
        </p>
      </motion.div>

      {/* Search Bar */}
      <motion.div variants={itemVariants} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 zoom-pop text-sm h-9"
            data-testid="input-search"
          />
        </div>
      </motion.div>

      {/* Manufacturers Table */}
      <motion.div variants={itemVariants}>
        <Card className="glowing-border overflow-hidden">
          {isLoading ? (
            <div className="p-6 text-center text-muted-foreground">
              Loading manufacturers...
            </div>
          ) : filteredManufacturers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Sl No.</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Email</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Phone</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Company</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Location</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Address</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Joined Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredManufacturers.map((mfg, idx) => (
                    <motion.tr
                      key={mfg.id}
                      variants={itemVariants}
                      className="border-b hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm font-medium">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium">
                        {mfg.username}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">{mfg.email}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            {mfg.phone || "—"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {mfg.company || "—"}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {mfg.location || "—"}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {mfg.address || "—"}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {mfg.createdAt ? new Date(mfg.createdAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`inline-block px-2 py-1 rounded-md text-xs font-semibold ${
                          mfg.status === "active" 
                            ? "bg-green-500/20 text-green-700 dark:text-green-400" 
                            : "bg-gray-500/20 text-gray-700 dark:text-gray-400"
                        }`}>
                          {mfg.status ? mfg.status.charAt(0).toUpperCase() + mfg.status.slice(1) : "Active"}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6 text-center text-muted-foreground">
              No manufacturers found
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
