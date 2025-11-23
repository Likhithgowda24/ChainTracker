import { ArrowLeft, Trash2, Edit2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface Product {
  id: string;
  productId: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string | null;
  manufacturerId: string;
}

export default function MyProducts() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const manufacturerId = localStorage.getItem("userId");

  const { data: products = [], isLoading, refetch } = useQuery<Product[]>({
    queryKey: ["/api/products", manufacturerId],
    queryFn: async () => {
      const response = await fetch(`/api/products?manufacturerId=${manufacturerId}`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("accessToken")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch products");
      const data = await response.json();
      return data.map((product: any) => ({
        ...product,
        price: typeof product.price === 'number' ? product.price : parseFloat(String(product.price) || '0'),
        stock: typeof product.stock === 'number' ? product.stock : parseInt(String(product.stock) || '0'),
      }));
    },
  });

  const handleDelete = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    
    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("accessToken")}`,
        },
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Product deleted successfully",
        });
        refetch();
      } else {
        toast({
          title: "Error",
          description: "Failed to delete product",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while deleting the product",
        variant: "destructive",
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full space-y-6"
    >
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold glowing-text">My Products</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your product inventory</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-4">No products yet</p>
          <Button onClick={() => setLocation("/add-product")} data-testid="button-add-first-product">
            Add Your First Product
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="menu-zoom-glow"
            >
              <Card className="p-6 hover-elevate transition-all">
                <div className="flex items-start justify-between gap-4">
                  {product.image && (
                    <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-secondary">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        data-testid={`img-product-${product.id}`}
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-2" data-testid={`text-product-name-${product.id}`}>
                      {product.name}
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Price</p>
                        <p className="font-semibold" data-testid={`text-product-price-${product.id}`}>${typeof product.price === 'number' ? product.price.toFixed(2) : parseFloat(String(product.price)).toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Stock</p>
                        <p className={`font-semibold ${product.stock > 0 ? 'text-green-500' : 'text-red-500'}`} data-testid={`text-product-stock-${product.id}`}>
                          {product.stock} units
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Product ID</p>
                        <p className="font-mono text-sm" data-testid={`text-product-id-${product.id}`}>{product.productId}</p>
                      </div>
                    </div>
                    {product.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-product-description-${product.id}`}>
                        {product.description}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setLocation(`/edit-product/${product.id}`)}
                      data-testid={`button-edit-product-${product.id}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(product.id)}
                      data-testid={`button-delete-product-${product.id}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Button
        onClick={() => setLocation("/add-product")}
        size="lg"
        data-testid="button-add-product-fab"
      >
        <Plus className="w-4 h-4 mr-2" />
        Add New Product
      </Button>
    </motion.div>
  );
}
