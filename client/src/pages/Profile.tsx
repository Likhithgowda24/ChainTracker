import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Camera, Package, Heart, Upload, X } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ReactCrop, { type Crop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

export default function Profile() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  
  const [profile, setProfile] = useState({
    username: "",
    email: "",
    bio: "",
    role: "customer",
    avatar: null as string | null,
  });

  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>({
    unit: '%',
    width: 50,
    height: 50,
    x: 25,
    y: 25,
  });
  const [croppedImageUrl, setCroppedImageUrl] = useState<string | null>(null);

  // Get current user from localStorage
  const userId = localStorage.getItem("userId");
  const storedRole = localStorage.getItem("role") || "customer";

  // Fetch user profile
  const { data: userData, isLoading: loadingUser } = useQuery<any>({
    queryKey: ["/api/auth/me"],
    enabled: !!userId,
  });

  // Update local state when user data is fetched
  useEffect(() => {
    if (userData) {
      setProfile({
        username: userData.username || "",
        email: userData.email || "",
        bio: userData.bio || "",
        role: userData.role || storedRole,
        avatar: userData.avatar || null,
      });
    }
  }, [userData, storedRole]);

  // Fetch orders (mock data for now)
  const orders = [
    { id: "SCT-2024-001", product: "Wireless Headphones", status: "delivered", date: "Dec 20, 2024" },
    { id: "SCT-2024-002", product: "Smart Watch", status: "in-transit", date: "Dec 22, 2024" },
  ];

  // Fetch wishlist (mock data for now)
  const wishlist = [
    { id: "PROD-003", name: "Power Bank 20000mAh", price: 1899 },
    { id: "PROD-006", name: "Mechanical Keyboard RGB", price: 4999 },
  ];

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: Partial<typeof profile>) => {
      const response = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({
          name: data.username,
          bio: data.bio,
          role: data.role,
        }),
      });
      if (!response.ok) throw new Error("Failed to update profile");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Upload avatar mutation
  const uploadAvatarMutation = useMutation({
    mutationFn: async (imageData: string) => {
      const response = await fetch("/api/users/avatar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({ avatar: imageData }),
      });
      if (!response.ok) throw new Error("Failed to upload avatar");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Avatar updated",
        description: "Your profile picture has been updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      setImageDialogOpen(false);
      setSelectedImage(null);
      setCroppedImageUrl(null);
    },
    onError: () => {
      toast({
        title: "Upload failed",
        description: "Failed to upload profile picture. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(profile);
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image smaller than 5MB",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
        setImageDialogOpen(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const getCroppedImg = (): string | null => {
    if (!imageRef.current || !crop.width || !crop.height) {
      toast({
        title: "Error",
        description: "Please select a crop area for your image",
        variant: "destructive",
      });
      return null;
    }

    const image = imageRef.current;
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    
    // Resize to max 512x512 for avatar
    const maxSize = 512;
    const cropWidth = crop.width * scaleX;
    const cropHeight = crop.height * scaleY;
    
    canvas.width = Math.min(cropWidth, maxSize);
    canvas.height = Math.min(cropHeight, maxSize);
    
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      toast({
        title: "Error",
        description: "Failed to process image",
        variant: "destructive",
      });
      return null;
    }

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      cropWidth,
      cropHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return canvas.toDataURL('image/jpeg', 0.85);
  };

  const handleCropComplete = () => {
    const croppedImage = getCroppedImg();
    if (croppedImage) {
      setCroppedImageUrl(croppedImage);
    }
  };

  const handleUploadCroppedImage = () => {
    if (!croppedImageUrl) {
      toast({
        title: "No image",
        description: "Please crop the image first",
        variant: "destructive",
      });
      return;
    }

    // Check image size (max 2MB after compression)
    const sizeInBytes = (croppedImageUrl.length * 3) / 4;
    if (sizeInBytes > 2 * 1024 * 1024) {
      toast({
        title: "Image too large",
        description: "Cropped image is too large. Please select a smaller area.",
        variant: "destructive",
      });
      return;
    }

    uploadAvatarMutation.mutate(croppedImageUrl);
  };

  const handleCancelCrop = () => {
    setImageDialogOpen(false);
    setSelectedImage(null);
    setCroppedImageUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (loadingUser) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-lg text-muted-foreground">Loading profile...</div>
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
        <h1 className="text-4xl font-bold mb-2">Profile</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative">
              <Avatar className="h-32 w-32">
                <AvatarImage src={profile.avatar || ""} alt={profile.username} />
                <AvatarFallback className="text-2xl">
                  {profile.username ? profile.username.slice(0, 2).toUpperCase() : "U"}
                </AvatarFallback>
              </Avatar>
              <Button
                size="icon"
                onClick={handleImageClick}
                className="absolute bottom-0 right-0 rounded-full h-10 w-10"
                data-testid="button-upload-avatar"
              >
                <Camera className="h-4 w-4" />
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                data-testid="input-file-avatar"
              />
            </div>
            <div>
              <h2 className="text-xl font-bold">{profile.username}</h2>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
              <Badge className="mt-2 capitalize">{profile.role}</Badge>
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
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      value={profile.username}
                      onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                      data-testid="input-username"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      disabled
                      className="opacity-60 cursor-not-allowed"
                      data-testid="input-email"
                    />
                    <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={profile.bio}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                      placeholder="Tell us about yourself..."
                      data-testid="textarea-bio"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    disabled={updateProfileMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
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

      {/* Image Crop Dialog */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Crop Your Profile Picture</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedImage && (
              <div className="max-h-[500px] overflow-auto">
                <ReactCrop
                  crop={crop}
                  onChange={(c) => setCrop(c)}
                  onComplete={handleCropComplete}
                  aspect={1}
                  circularCrop
                >
                  <img
                    ref={imageRef}
                    src={selectedImage}
                    alt="Crop preview"
                    style={{ maxWidth: '100%' }}
                  />
                </ReactCrop>
              </div>
            )}
            
            {croppedImageUrl && (
              <div className="flex flex-col items-center gap-2">
                <p className="text-sm text-muted-foreground">Preview:</p>
                <Avatar className="h-32 w-32">
                  <AvatarImage src={croppedImageUrl} alt="Cropped preview" />
                </Avatar>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={handleCancelCrop}
              disabled={uploadAvatarMutation.isPending}
              data-testid="button-cancel-crop"
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={handleUploadCroppedImage}
              disabled={!croppedImageUrl || uploadAvatarMutation.isPending}
              data-testid="button-upload-cropped"
            >
              <Upload className="h-4 w-4 mr-2" />
              {uploadAvatarMutation.isPending ? "Uploading..." : "Upload"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
