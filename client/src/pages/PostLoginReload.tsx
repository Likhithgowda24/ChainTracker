import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, Heart, ArrowRight, Loader } from "lucide-react";

export default function PostLoginReload() {
  const [, setLocation] = useLocation();
  const [isReady, setIsReady] = useState(false);

  // Fetch orders
  const { data: orders = [], isLoading: ordersLoading } = useQuery<any[]>({
    queryKey: ["/api/orders"],
  });

  // Fetch wishlist
  const { data: wishlist = [], isLoading: wishlistLoading } = useQuery<any[]>({
    queryKey: ["/api/wishlist"],
  });

  useEffect(() => {
    // Wait for data to load or timeout after 3 seconds
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 3000);

    if (!ordersLoading && !wishlistLoading && orders.length > 0) {
      setIsReady(true);
    }

    return () => clearTimeout(timer);
  }, [ordersLoading, wishlistLoading, orders]);

  useEffect(() => {
    if (isReady) {
      const redirectTimer = setTimeout(() => {
        setLocation("/");
      }, 2000);
      return () => clearTimeout(redirectTimer);
    }
  }, [isReady, setLocation]);

  return (
    <div className="fixed inset-0 flex items-center justify-center glowing-bg overflow-hidden p-4">
      {/* Animated background orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(147, 51, 234, 0.4) 0%, transparent 70%)",
        }}
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.4, 0.6, 0.4],
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />

      <motion.div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(245, 158, 11, 0.35) 0%, transparent 70%)",
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 5, repeat: Infinity, delay: 0.5 }}
      />

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 max-w-md w-full space-y-6"
      >
        <div className="text-center">
          <h2 className="text-3xl font-bold glowing-text mb-2">Welcome Back!</h2>
          <p className="text-muted-foreground">Loading your data...</p>
        </div>

        {/* Orders Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                <span className="font-semibold">Your Orders</span>
              </div>
              <Badge variant="secondary">{orders.length}</Badge>
            </div>
            {ordersLoading ? (
              <div className="flex items-center justify-center py-4 gap-2">
                <Loader className="h-4 w-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : orders.length > 0 ? (
              <div className="space-y-2">
                {orders.slice(0, 3).map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-2 bg-muted/50 rounded text-sm"
                  >
                    <span className="truncate">{order.orderId}</span>
                    <Badge variant="outline" className="text-xs">
                      {order.status}
                    </Badge>
                  </div>
                ))}
                {orders.length > 3 && (
                  <p className="text-xs text-muted-foreground pt-2">
                    +{orders.length - 3} more orders
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-2">
                No orders yet. Start shopping!
              </p>
            )}
          </Card>
        </motion.div>

        {/* Wishlist Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-destructive fill-destructive" />
                <span className="font-semibold">Your Wishlist</span>
              </div>
              <Badge variant="secondary">{wishlist.length}</Badge>
            </div>
            {wishlistLoading ? (
              <div className="flex items-center justify-center py-4 gap-2">
                <Loader className="h-4 w-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : wishlist.length > 0 ? (
              <div className="space-y-2">
                {wishlist.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2 bg-muted/50 rounded text-sm"
                  >
                    <span className="truncate">{item.productId}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                ))}
                {wishlist.length > 3 && (
                  <p className="text-xs text-muted-foreground pt-2">
                    +{wishlist.length - 3} more items
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-2">
                No items saved. Explore the shop!
              </p>
            )}
          </Card>
        </motion.div>

        {/* Loading indicator */}
        <motion.div
          className="flex justify-center pt-4"
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <div className="w-2 h-2 rounded-full bg-primary" />
            <div className="w-2 h-2 rounded-full bg-primary" />
          </div>
        </motion.div>

        <p className="text-center text-xs text-muted-foreground">
          Redirecting to dashboard...
        </p>
      </motion.div>
    </div>
  );
}
