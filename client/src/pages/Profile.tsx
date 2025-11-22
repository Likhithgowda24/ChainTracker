import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Camera, Package, Heart } from "lucide-react";
import { motion } from "framer-motion";

export default function Profile() {
  const [profile, setProfile] = useState({
    name: "likhithgowda581",
    email: "likhithgowda263@gmail.com",
    bio: "Supply chain administrator and blockchain enthusiast",
  });

  const orders = [
    { id: "SCT-2024-001", product: "Wireless Headphones", status: "delivered", date: "Dec 20, 2024" },
    { id: "SCT-2024-002", product: "Smart Watch", status: "in-transit", date: "Dec 22, 2024" },
  ];

  const wishlist = [
    { id: "PROD-003", name: "Power Bank 20000mAh", price: 1899 },
    { id: "PROD-006", name: "Mechanical Keyboard RGB", price: 4999 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-4xl font-bold mb-2">Profile</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative">
              <Avatar className="h-32 w-32">
                <AvatarImage src="" alt={profile.name} />
                <AvatarFallback className="text-2xl">
                  {profile.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button
                size="icon"
                className="absolute bottom-0 right-0 rounded-full h-10 w-10"
                data-testid="button-upload-avatar"
              >
                <Camera className="h-4 w-4" />
              </Button>
            </div>
            <div>
              <h2 className="text-xl font-bold">{profile.name}</h2>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
              <Badge className="mt-2">Admin</Badge>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2">
          <Tabs defaultValue="details">
            <TabsList>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="orders">Orders</TabsTrigger>
              <TabsTrigger value="wishlist">Wishlist</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="mt-6">
              <Card className="p-6">
                <form className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Username</Label>
                    <Input
                      id="name"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      data-testid="input-username"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      data-testid="input-email"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={profile.bio}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                      data-testid="textarea-bio"
                    />
                  </div>
                  <Button data-testid="button-save-profile">Save Changes</Button>
                </form>
              </Card>
            </TabsContent>

            <TabsContent value="orders" className="mt-6">
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id} className="p-4 hover-elevate cursor-pointer" data-testid={`card-order-${order.id}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Package className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-mono text-sm">{order.id}</p>
                          <p className="font-medium">{order.product}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={order.status === "delivered" ? "bg-green-500/10 text-green-700 dark:text-green-400" : "bg-blue-500/10 text-blue-700 dark:text-blue-400"}>
                          {order.status}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">{order.date}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="wishlist" className="mt-6">
              <div className="space-y-4">
                {wishlist.map((item) => (
                  <Card key={item.id} className="p-4 hover-elevate cursor-pointer" data-testid={`card-wishlist-${item.id}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                        <div>
                          <p className="font-mono text-xs text-muted-foreground">{item.id}</p>
                          <p className="font-medium">{item.name}</p>
                        </div>
                      </div>
                      <p className="text-lg font-bold">₹{item.price.toLocaleString()}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </motion.div>
  );
}
