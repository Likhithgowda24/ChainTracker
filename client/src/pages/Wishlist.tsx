import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingCart, Trash2, Package } from "lucide-react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Wishlist, Product } from "@shared/schema";

import laptopImage from "@assets/generated_images/modern_aluminum_laptop.png";
import smartphoneImage from "@assets/generated_images/premium_smartphone_device.png";
import headphonesImage from "@assets/generated_images/premium_wireless_headphones.png";
import smartwatchImage from "@assets/generated_images/elegant_smartwatch.png";
import speakerImage from "@assets/generated_images/premium_portable_speaker.png";

const productImages: Record<string, string> = {
  "PROD-001": headphonesImage,
  "PROD-002": smartwatchImage,
  "PROD-003": smartphoneImage,
  "PROD-004": laptopImage,
  "PROD-005": speakerImage,
  "PROD-006": headphonesImage,
};

// Mock product data to use as fallback when backend products aren't available
const mockProducts = [
  { id: "uuid-1", productId: "PROD-001", name: "Wireless Bluetooth Headphones", price: 2499, category: "Electronics", description: "Premium wireless headphones" },
  { id: "uuid-2", productId: "PROD-002", name: "Smart Watch Series 5", price: 12999, category: "Wearables", description: "Advanced smartwatch with health tracking" },
  { id: "uuid-3", productId: "PROD-003", name: "Premium Smartphone Pro Max", price: 89999, category: "Electronics", description: "Latest flagship smartphone" },
  { id: "uuid-4", productId: "PROD-004", name: "Ultra-thin Aluminum Laptop", price: 84999, category: "Computers", description: "Lightweight professional laptop" },
  { id: "uuid-5", productId: "PROD-005", name: "Premium Portable Speaker", price: 4999, category: "Audio", description: "High-quality portable speaker" },
  { id: "uuid-6", productId: "PROD-006", name: "Wireless Gaming Mouse", price: 1499, category: "Accessories", description: "Precision gaming mouse" },
];

export default function WishlistPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  // Check if user is logged in
  const accessToken = localStorage.getItem("accessToken");
  const isLoggedIn = !!accessToken;

  const { data: wishlistItems = [], isLoading, error } = useQuery<Wishlist[]>({
    queryKey: ["/api/wishlist"],
    enabled: isLoggedIn,
    retry: false,
  });

  // Fetch products from backend (fallback to mock if unavailable)
  const { data: backendProducts = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    retry: false,
  });

  // Use backend products if available, otherwise use mock
  const allProducts = backendProducts.length > 0 ? backendProducts : mockProducts;

  const removeFromWishlistMutation = useMutation({
    mutationFn: async (productId: string) => {
      return await apiRequest("DELETE", `/api/wishlist/${productId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Removed from wishlist",
        description: "Product has been removed from your wishlist",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove product from wishlist",
        variant: "destructive",
      });
    },
  });

  // Match wishlist items with products using product_id field
  const wishlistProducts = allProducts.filter((product) =>
    wishlistItems.some((item) => item.productId === product.productId)
  );

  // Show login prompt if not authenticated
  if (!isLoggedIn) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-8"
      >
        <div>
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <Heart className="h-10 w-10 text-primary fill-primary" />
            My Wishlist
          </h1>
          <p className="text-muted-foreground">
            Products you've saved for later
          </p>
        </div>

        <Card className="p-12 text-center">
          <Heart className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">Please login to view your wishlist</h3>
          <p className="text-muted-foreground mb-6">
            You need to be logged in to save and view your favorite products
          </p>
          <Button asChild data-testid="button-login">
            <a href="/login">
              Login to Continue
            </a>
          </Button>
        </Card>
      </motion.div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Package className="h-12 w-12 mx-auto mb-3 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Loading wishlist...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
          <Heart className="h-10 w-10 text-primary fill-primary" />
          My Wishlist
        </h1>
        <p className="text-muted-foreground">
          Products you've saved for later
        </p>
      </div>

      {wishlistProducts.length === 0 ? (
        <Card className="p-12 text-center">
          <Heart className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
          <p className="text-muted-foreground mb-6">
            Save products you love to your wishlist
          </p>
          <Button asChild>
            <a href="/shop">
              <ShoppingCart className="h-4 w-4 mr-2" />
              Browse Products
            </a>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistProducts.map((product) => (
            <Card
              key={product.id}
              className="overflow-hidden hover-elevate cursor-pointer"
              data-testid={`card-wishlist-${product.id}`}
              onClick={() => setLocation(`/loading?redirect=${encodeURIComponent(`/shop?scroll=${product.productId}`)}`)}
            >
              <div className="relative h-48 bg-muted">
                <img
                  src={productImages[product.productId] || laptopImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                <Button
                  size="icon"
                  variant="destructive"
                  className="absolute top-2 right-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromWishlistMutation.mutate(product.productId);
                  }}
                  data-testid={`button-remove-wishlist-${product.id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-lg">{product.name}</h3>
                    <Badge variant="secondary" className="ml-2">
                      ₹{product.price}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.location.href = `/shop?scroll=${product.productId}`;
                    }}
                    data-testid={`button-order-wishlist-${product.id}`}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Order Now
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          {wishlistProducts.length} {wishlistProducts.length === 1 ? "item" : "items"} in your wishlist
        </p>
      </div>
    </motion.div>
  );
}
