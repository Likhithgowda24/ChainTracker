import { Package, Truck, Users, CheckCircle } from "lucide-react";
import { QuickStatsCard } from "@/components/QuickStatsCard";
import { ShipmentCard } from "@/components/ShipmentCard";
import { ActivityFeed } from "@/components/ActivityFeed";
import { ProductCard } from "@/components/ProductCard";
import { motion } from "framer-motion";

export default function Dashboard() {
  const stats = [
    { title: "Active Products", value: "2,847", icon: Package, trend: { value: 12.5, isPositive: true } },
    { title: "In Transit", value: "1,243", icon: Truck, trend: { value: 8.2, isPositive: true } },
    { title: "Total Customers", value: "8,924", icon: Users, trend: { value: 3.1, isPositive: false } },
    { title: "Delivered", value: "15,672", icon: CheckCircle, trend: { value: 15.3, isPositive: true } },
  ];

  const recentShipments = [
    {
      shipmentId: "SCT-2024-001",
      productName: "Wireless Bluetooth Headphones",
      status: "in-transit" as const,
      currentLocation: "Mumbai Distribution Center",
      destination: "Bangalore, Karnataka",
      estimatedDelivery: "Dec 25, 2024",
    },
    {
      shipmentId: "SCT-2024-002",
      productName: "Smart Watch Series 5",
      status: "delivered" as const,
      currentLocation: "Bangalore Delivery Hub",
      destination: "Bangalore, Karnataka",
      estimatedDelivery: "Dec 20, 2024",
    },
  ];

  const activities = [
    {
      id: "1",
      type: "order" as const,
      title: "New Order Placed",
      description: "Order #SCT-2024-001 placed by John Doe",
      timestamp: "5 min ago",
    },
    {
      id: "2",
      type: "shipment" as const,
      title: "Shipment in Transit",
      description: "Order #SCT-2024-002 has left Mumbai",
      timestamp: "1 hour ago",
    },
  ];

  const shopProducts = [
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
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your supply chain overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <QuickStatsCard
            key={stat.title}
            {...stat}
            onClick={() => console.log(`${stat.title} clicked`)}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold mb-4">Recent Shipments</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentShipments.map((shipment) => (
                <ShipmentCard
                  key={shipment.shipmentId}
                  {...shipment}
                  onClick={() => console.log("Shipment clicked:", shipment.shipmentId)}
                />
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-4">Shop List</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shopProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  {...product}
                  onOrder={(id, qty) => console.log("Order:", id, qty)}
                  onWishlist={(id) => console.log("Wishlist:", id)}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <ActivityFeed
            activities={activities}
            onActivityClick={(id) => console.log("Activity:", id)}
          />
        </div>
      </div>
    </motion.div>
  );
}
