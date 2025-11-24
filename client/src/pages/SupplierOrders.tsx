import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, User, Mail, DollarSign, MapPin, Factory } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";

interface AssignedOrder {
  orderId: string;
  productName: string;
  productPrice: number;
  customerName: string;
  customerEmail: string;
  quantity: number;
  totalPrice: number;
  status: string;
  manufacturerName: string;
  assignedAt: string;
}

export default function SupplierOrders() {
  const [selectedOrder, setSelectedOrder] = useState<AssignedOrder | null>(null);

  const { data: rawOrders = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/supplier/assigned-orders"],
    refetchInterval: 2000,
    staleTime: 0,
    gcTime: 0,
  });

  const orders = rawOrders.map((order) => ({
    ...order,
    productPrice: typeof order.productPrice === 'number' ? order.productPrice : parseFloat(String(order.productPrice || 0)),
    totalPrice: typeof order.totalPrice === 'number' ? order.totalPrice : parseFloat(String(order.totalPrice || 0)),
  }));

  const statusColors: Record<string, string> = {
    "pending": "bg-yellow-500/20 text-yellow-700",
    "confirmed": "bg-blue-500/20 text-blue-700",
    "in-transit": "bg-purple-500/20 text-purple-700",
    "processing": "bg-orange-500/20 text-orange-700",
    "delivered": "bg-green-500/20 text-green-700",
    "cancelled": "bg-red-500/20 text-red-700",
  };

  const stats = {
    totalOrders: orders.length,
    totalValue: orders.reduce((sum, o) => sum + o.totalPrice, 0),
    inTransit: orders.filter(o => o.status === "in-transit").length,
    delivered: orders.filter(o => o.status === "delivered").length,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 glowing-text">Assigned Orders</h1>
        <p className="text-muted-foreground">
          Track orders assigned to you by manufacturers
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border border-primary/20 bg-background/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold glowing-text">{stats.totalOrders}</div>
          </CardContent>
        </Card>

        <Card className="border border-primary/20 bg-background/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold glowing-text">₹{stats.totalValue.toFixed(0)}</div>
          </CardContent>
        </Card>

        <Card className="border border-primary/20 bg-background/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              In-Transit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold glowing-text">{stats.inTransit}</div>
          </CardContent>
        </Card>

        <Card className="border border-primary/20 bg-background/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Delivered
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold glowing-text">{stats.delivered}</div>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Order Details</h2>
        {orders.length === 0 ? (
          <Card className="border border-primary/20 bg-background/50">
            <CardContent className="pt-8 pb-8 text-center">
              <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-muted-foreground">
                No assigned orders yet. Orders will appear here when manufacturers assign them to you.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Card
                key={order.orderId}
                className="border border-primary/20 bg-background/50 hover:border-primary/40 cursor-pointer transition-colors hover-elevate"
                onClick={() => setSelectedOrder(order)}
                data-testid={`card-supplier-order-${order.orderId}`}
              >
                <CardContent className="pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    {/* Order ID & Product */}
                    <div className="md:col-span-2">
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Order</p>
                      <p className="font-medium text-foreground">{order.orderId}</p>
                      <p className="text-sm text-primary mt-1">{order.productName}</p>
                    </div>

                    {/* Customer Info */}
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Customer</p>
                      <p className="font-medium text-foreground text-sm">{order.customerName}</p>
                      <p className="text-xs text-muted-foreground truncate">{order.customerEmail}</p>
                    </div>

                    {/* Manufacturer */}
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Manufacturer</p>
                      <p className="font-medium text-foreground text-sm">{order.manufacturerName}</p>
                    </div>

                    {/* Quantity & Price */}
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Qty & Price</p>
                      <p className="font-medium text-foreground">{order.quantity} units</p>
                      <p className="text-xs text-primary">₹{order.productPrice.toFixed(2)} each</p>
                    </div>

                    {/* Amount & Status */}
                    <div className="flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-1">Total</p>
                        <p className="font-bold text-primary">₹{order.totalPrice.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Badge className={`${statusColors[order.status] || "bg-secondary/50"} text-xs`}>
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Order Details Dialog */}
      <Dialog
        open={selectedOrder !== null}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>{selectedOrder?.orderId}</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              {/* Product Section */}
              <div className="bg-secondary/20 p-3 rounded-lg">
                <p className="text-xs font-semibold text-muted-foreground mb-2">Product</p>
                <p className="font-semibold text-foreground">{selectedOrder.productName}</p>
                <p className="text-sm text-primary mt-1">₹{selectedOrder.productPrice.toFixed(2)} per unit</p>
              </div>

              {/* Customer Section */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">Customer Information</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedOrder.customerName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{selectedOrder.customerEmail}</span>
                  </div>
                </div>
              </div>

              {/* Manufacturer Section */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">Assigned By</p>
                <div className="flex items-center gap-2">
                  <Factory className="w-4 h-4 text-muted-foreground" />
                  <span>{selectedOrder.manufacturerName}</span>
                </div>
              </div>

              {/* Order Details Section */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">Order Information</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Quantity:</span>
                    <span className="font-medium">{selectedOrder.quantity} units</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Unit Price:</span>
                    <span className="font-medium">₹{selectedOrder.productPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-semibold">Total Amount:</span>
                    <span className="font-bold text-primary text-lg">₹{selectedOrder.totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">Status</p>
                <Badge className={statusColors[selectedOrder.status] || "bg-secondary/50"}>
                  {selectedOrder.status}
                </Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
