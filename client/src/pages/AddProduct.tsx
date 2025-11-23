import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";

export default function AddProduct() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    description: "",
    quantity: "",
    unitPrice: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!formData.name || !formData.sku || !formData.quantity || !formData.unitPrice) {
        toast({
          title: "Error",
          description: "Please fill in all required fields",
          variant: "destructive",
        });
        return;
      }

      // Create product
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({
          name: formData.name,
          sku: formData.sku,
          description: formData.description,
          quantity: parseInt(formData.quantity),
          unitPrice: parseFloat(formData.unitPrice),
          manufacturerId: localStorage.getItem("userId"),
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Product added successfully!",
        });
        
        // Invalidate products query to refresh My Products page
        const manufacturerId = localStorage.getItem("userId");
        queryClient.invalidateQueries({ queryKey: ["/api/products", manufacturerId] });
        queryClient.invalidateQueries({ queryKey: ["/api/manufacturer/stats"] });
        
        // Reset form
        setFormData({
          name: "",
          sku: "",
          description: "",
          quantity: "",
          unitPrice: "",
        });

        // Redirect to dashboard
        setTimeout(() => {
          setLocation("/");
        }, 1000);
      } else {
        const data = await response.json();
        toast({
          title: "Error",
          description: data.error || "Failed to add product",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error adding product:", error);
      toast({
        title: "Error",
        description: "An error occurred while adding the product",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-2xl mx-auto space-y-6"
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
          <h1 className="text-3xl font-bold glowing-text">Add New Product</h1>
          <p className="text-sm text-muted-foreground mt-1">Create a new product in your inventory</p>
        </div>
      </div>

      <Card className="p-6 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g., Industrial Component A"
                value={formData.name}
                onChange={handleInputChange}
                disabled={isLoading}
                data-testid="input-product-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sku">SKU *</Label>
              <Input
                id="sku"
                name="sku"
                placeholder="e.g., MFG-001"
                value={formData.sku}
                onChange={handleInputChange}
                disabled={isLoading}
                data-testid="input-product-sku"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              name="description"
              placeholder="Describe your product..."
              value={formData.description}
              onChange={handleInputChange}
              disabled={isLoading}
              className="w-full px-3 py-2 border rounded-md bg-background text-foreground placeholder-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              rows={4}
              data-testid="textarea-product-description"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                placeholder="e.g., 500"
                value={formData.quantity}
                onChange={handleInputChange}
                disabled={isLoading}
                data-testid="input-product-quantity"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unitPrice">Unit Price ($) *</Label>
              <Input
                id="unitPrice"
                name="unitPrice"
                type="number"
                placeholder="e.g., 19.99"
                value={formData.unitPrice}
                onChange={handleInputChange}
                disabled={isLoading}
                step="0.01"
                data-testid="input-product-price"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLocation("/")}
              disabled={isLoading}
              className="flex-1"
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1"
              data-testid="button-add-product"
            >
              {isLoading ? "Adding Product..." : "Add Product"}
            </Button>
          </div>
        </form>
      </Card>
    </motion.div>
  );
}
