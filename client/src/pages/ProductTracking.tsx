import { useState, useEffect } from "react";
import { Search, Package, Radio, MapPin, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TrackingTimeline } from "@/components/TrackingTimeline";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

import smartphoneImage from "@assets/generated_images/premium_smartphone_device.png";
import headphonesImage from "@assets/generated_images/premium_wireless_headphones.png";
import laptopImage from "@assets/generated_images/modern_aluminum_laptop.png";
import smartwatchImage from "@assets/generated_images/elegant_smartwatch.png";
import speakerImage from "@assets/generated_images/premium_portable_speaker.png";

const allProducts = [
  {
    id: "PROD-001",
    name: "Wireless Bluetooth Headphones",
    price: 2499,
    category: "Electronics",
    stock: 45,
    image: headphonesImage,
  },
  {
    id: "PROD-002",
    name: "Smart Watch Series 5",
    price: 12999,
    category: "Wearables",
    stock: 23,
    image: smartwatchImage,
  },
  {
    id: "PROD-003",
    name: "Premium Smartphone Pro Max",
    price: 89999,
    category: "Electronics",
    stock: 15,
    image: smartphoneImage,
  },
  {
    id: "PROD-004",
    name: "Ultra-thin Aluminum Laptop",
    price: 84999,
    category: "Computers",
    stock: 8,
    image: laptopImage,
  },
  {
    id: "PROD-005",
    name: "Premium Portable Speaker",
    price: 4999,
    category: "Audio",
    stock: 34,
    image: speakerImage,
  },
  {
    id: "PROD-006",
    name: "Wireless Gaming Mouse",
    price: 1499,
    category: "Accessories",
    stock: 67,
    image: headphonesImage,
  },
];

export default function ProductTracking() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchId, setSearchId] = useState("");
  const [showTracking, setShowTracking] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const { data: trackingData, isLoading } = useQuery({
    queryKey: ["/api/tracking", searchId],
    enabled: showTracking && !!searchId,
    refetchInterval: 5000,
  });

  // Fetch order details to get customer's address
  const { data: orders = [] } = useQuery({
    queryKey: ["/api/orders"],
    enabled: showTracking && !!searchId,
  });

  useEffect(() => {
    if (trackingData) {
      setLastUpdated(new Date());
    }
  }, [trackingData]);

  // Find the order that matches the search ID
  const matchedOrder = orders.find(
    (order: any) => order.orderId === searchId || order.productId === searchId
  );

  // Check if search ID is a product ID
  const isProductId = searchId.toUpperCase().startsWith("PROD-");
  const foundProduct = allProducts.find((p) => p.id === searchId.toUpperCase());

  // Format destination address from order
  const getDestinationAddress = () => {
    if (matchedOrder?.shippingAddress) {
      const addr = matchedOrder.shippingAddress;
      return `${addr.city}, ${addr.state} - ${addr.zipCode}`;
    }
    return "Loading address...";
  };

  const trackingEvents = trackingData?.events || [
    {
      id: "1",
      status: "ordered",
      location: "Order placed - Delhi Warehouse",
      timestamp: "2024-12-20 10:00 AM",
      txHash: "0x1234567890abcdef1234567890abcdef12345678",
      metadata: "Order confirmed and processing started",
    },
    {
      id: "2",
      status: "in-transit",
      location: "Package dispatched - Mumbai Hub",
      timestamp: "2024-12-21 02:30 PM",
      txHash: "0xabcdef1234567890abcdef1234567890abcdef12",
      metadata: "In transit to destination",
      isActive: true,
    },
    {
      id: "3",
      status: "in-transit",
      location: "Arrival at Bangalore Distribution Center",
      timestamp: "2024-12-22 09:15 AM",
      txHash: "0x567890abcdef1234567890abcdef1234567890ab",
    },
  ];

  const handleSearch = () => {
    if (!searchId.trim()) return;

    // Check if it's a product ID (PROD-XXX format)
    if (searchId.toUpperCase().startsWith("PROD-")) {
      const product = allProducts.find((p) => p.id === searchId.toUpperCase());
      if (product) {
        // Navigate to shop with product
        setLocation(`/loading?redirect=${encodeURIComponent(`/shop?scroll=${product.id}`)}`);
      } else {
        toast({
          title: "Product Not Found",
          description: `No product found with ID: ${searchId}`,
          variant: "destructive",
        });
      }
    } else {
      // It's an order ID, show tracking
      setShowTracking(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-4xl font-bold mb-2">Track Product</h1>
        <p className="text-muted-foreground">Enter a Product ID to track your shipment in real-time</p>
      </div>

      <Card className="p-6">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Enter Product ID (e.g., PROD-001) or Order ID (e.g., SCT-2024-001)"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-10 text-lg"
              data-testid="input-product-id"
            />
          </div>
          <Button onClick={handleSearch} size="lg" data-testid="button-track">
            Search
          </Button>
        </div>
      </Card>

      {showTracking && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold">Shipment Timeline</h2>
                <div className="flex items-center gap-2">
                  <Badge className="bg-green-500/10 text-green-700 dark:text-green-400 flex items-center gap-1" data-testid="badge-live-tracking">
                    <Radio className="h-3 w-3 animate-pulse" />
                    Live Tracking
                  </Badge>
                  <span className="text-xs text-muted-foreground" data-testid="text-last-updated">
                    Updated {lastUpdated.toLocaleTimeString()}
                  </span>
                </div>
              </div>
              <TrackingTimeline events={trackingEvents} />
            </Card>
          </div>

          <div className="space-y-6">
            {/* Customer Destination Card - Prominent Display */}
            <Card className="p-6 bg-gradient-to-br from-primary/20 to-accent/10 border-primary/40">
              <div className="flex items-start gap-3">
                <MapPin className="h-6 w-6 text-primary mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">Delivery Destination</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {matchedOrder?.shippingAddress
                      ? `${matchedOrder.shippingAddress.city}, ${matchedOrder.shippingAddress.state} - ${matchedOrder.shippingAddress.zipCode}`
                      : "Enter Order ID to view address"}
                  </p>
                  {matchedOrder?.customerName && (
                    <div className="flex items-center gap-2 pt-2 border-t">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{matchedOrder.customerName}</span>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4">Order Details</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Order ID</p>
                    <p className="font-mono font-medium">{matchedOrder?.orderId || searchId}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Product Name</p>
                  <p className="font-medium">{matchedOrder?.productName || "Product"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-400 capitalize">
                    {matchedOrder?.status || "In Transit"}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Current Location</p>
                  <p className="font-medium">Mumbai Hub</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Quantity</p>
                  <p className="font-medium">{matchedOrder?.quantity || 1}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-primary/10 to-accent/10">
              <h3 className="font-semibold mb-2">Blockchain Verified</h3>
              <p className="text-sm text-muted-foreground">
                All tracking events are recorded on the blockchain for immutable verification and transparency.
              </p>
            </Card>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
