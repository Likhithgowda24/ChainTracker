import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export default function Shop() {
  const [searchQuery, setSearchQuery] = useState("");

  const products = [
    {
      id: "PROD-001",
      name: "Wireless Bluetooth Headphones",
      price: 2499,
      category: "Electronics",
      stock: 45,
    },
    {
      id: "PROD-002",
      name: "Smart Watch Series 5",
      price: 12999,
      category: "Wearables",
      stock: 23,
    },
    {
      id: "PROD-003",
      name: "Portable Power Bank 20000mAh",
      price: 1899,
      category: "Accessories",
      stock: 89,
    },
    {
      id: "PROD-004",
      name: "Wireless Gaming Mouse",
      price: 1499,
      category: "Electronics",
      stock: 67,
    },
    {
      id: "PROD-005",
      name: "USB-C Hub 7-in-1",
      price: 2299,
      category: "Accessories",
      stock: 34,
    },
    {
      id: "PROD-006",
      name: "Mechanical Keyboard RGB",
      price: 4999,
      category: "Electronics",
      stock: 12,
    },
  ];

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-4xl font-bold mb-2">Shop</h1>
        <p className="text-muted-foreground">Browse and order products from our inventory</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-products"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            {...product}
            onOrder={(id, qty) => console.log("Order placed:", id, qty)}
            onWishlist={(id) => console.log("Added to wishlist:", id)}
          />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No products found</p>
        </div>
      )}
    </motion.div>
  );
}
