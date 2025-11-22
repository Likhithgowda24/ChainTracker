import { CustomerTable } from "@/components/CustomerTable";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export default function Customers() {
  const [searchQuery, setSearchQuery] = useState("");

  const customers = [
    {
      id: "1",
      name: "John Doe",
      email: "john@example.com",
      totalOrders: 24,
      status: "active" as const,
      joinedDate: "Jan 2024",
    },
    {
      id: "2",
      name: "Jane Smith",
      email: "jane@example.com",
      totalOrders: 18,
      status: "active" as const,
      joinedDate: "Feb 2024",
    },
    {
      id: "3",
      name: "Bob Johnson",
      email: "bob@example.com",
      totalOrders: 7,
      status: "inactive" as const,
      joinedDate: "Mar 2024",
    },
    {
      id: "4",
      name: "Alice Williams",
      email: "alice@example.com",
      totalOrders: 31,
      status: "active" as const,
      joinedDate: "Jan 2024",
    },
    {
      id: "5",
      name: "Charlie Brown",
      email: "charlie@example.com",
      totalOrders: 15,
      status: "active" as const,
      joinedDate: "Apr 2024",
    },
  ];

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-4xl font-bold mb-2">Customers</h1>
        <p className="text-muted-foreground">Manage your customer relationships and view their order history</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search customers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-customers"
        />
      </div>

      <CustomerTable
        customers={filteredCustomers}
        onViewDetails={(id) => console.log("View details:", id)}
        onContact={(id) => console.log("Contact customer:", id)}
      />

      {filteredCustomers.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No customers found</p>
        </div>
      )}
    </motion.div>
  );
}
