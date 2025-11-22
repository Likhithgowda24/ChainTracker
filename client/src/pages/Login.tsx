import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { OTPInput } from "@/components/OTPInput";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type LoginStep = "credentials" | "otp" | "success";
type ContactMethod = "email" | "phone";

export default function Login() {
  const { toast } = useToast();
  const [step, setStep] = useState<LoginStep>("credentials");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<"customer" | "manufacturer" | "retailer" | "supplier" | "admin">("customer");
  const [contactMethod, setContactMethod] = useState<ContactMethod>("email");
  const [contact, setContact] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !contact) {
      setError("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const endpoint = contactMethod === "email" ? "/api/auth/send-otp" : "/api/auth/send-otp-phone";
      const payload: any = {
        username,
        role,
      };
      
      if (contactMethod === "email") {
        payload.email = contact;
      } else {
        payload.phone = contact;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setStep("otp");
        toast({
          title: "OTP Sent",
          description: `Check your ${contactMethod} for the 6-digit code`,
        });
      } else {
        try {
          const data = await response.json();
          setError(data.error || "Failed to send OTP");
        } catch {
          setError("Failed to send OTP");
        }
      }
    } catch (err) {
      console.error("Send OTP error:", err);
      setError("Error sending OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (otp: string) => {
    setIsLoading(true);
    setError("");
    try {
      const payload: any = {
        code: otp,
        username,
        role,
      };
      
      if (contactMethod === "email") {
        payload.email = contact;
      } else {
        payload.phone = contact;
      }

      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        setError("Invalid response from server");
        return;
      }

      if (response.ok) {
        localStorage.setItem("token", data.accessToken);
        localStorage.setItem("userId", data.userId);
        localStorage.setItem("role", data.role);
        localStorage.setItem("username", data.username);
        localStorage.setItem("email", contact);
        setStep("success");
        toast({ title: "Success", description: "Login successful!" });
        setTimeout(() => {
          window.location.href = "/";
        }, 1500);
      } else {
        setError(data.error || "Invalid OTP");
      }
    } catch (err) {
      console.error("Verify OTP error:", err);
      setError("Error verifying OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!username || !contact) {
      setError("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const endpoint = contactMethod === "email" ? "/api/auth/send-otp" : "/api/auth/send-otp-phone";
      const payload: any = {
        username,
        role,
      };
      
      if (contactMethod === "email") {
        payload.email = contact;
      } else {
        payload.phone = contact;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast({
          title: "OTP Resent",
          description: `A new code has been sent to your ${contactMethod}`,
        });
      } else {
        try {
          const data = await response.json();
          setError(data.error || "Failed to resend OTP");
        } catch {
          setError("Failed to resend OTP");
        }
      }
    } catch (err) {
      console.error("Resend OTP error:", err);
      setError("Error resending OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToCredentials = () => {
    setStep("credentials");
    setError("");
  };

  if (step === "success") {
    return (
      <div className="min-h-screen flex items-center justify-center glowing-bg p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <div className="flex justify-center mb-6">
              <div className="h-20 w-20 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                <div className="text-4xl">✓</div>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-2xl font-bold mb-2">Welcome, {username}!</h2>
            <p className="text-muted-foreground mb-4">
              You have been logged in as <span className="font-semibold capitalize">{role}</span>
            </p>
            <p className="text-sm text-muted-foreground">Redirecting to dashboard...</p>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <div className="min-h-screen flex items-center justify-center glowing-bg p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <Logo size="lg" showText={false} />
            </div>
            <h1 className="text-2xl font-bold">Verify OTP</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Enter the 6-digit code sent to your {contactMethod}
            </p>
          </div>

          <Card className="p-6 zoom-pop space-y-4">
            <div className="p-3 bg-muted rounded-md text-sm text-center">
              <p className="text-muted-foreground">
                {contactMethod === "email" ? (
                  <>
                    Code sent to <br /> <span className="font-semibold">{contact}</span>
                  </>
                ) : (
                  <>
                    Code sent to <br /> <span className="font-semibold">{contact}</span>
                  </>
                )}
              </p>
            </div>

            <OTPInput
              onOTPSubmit={handleVerifyOTP}
              onResend={handleResendOTP}
              isLoading={isLoading}
              error={error}
            />

            <Button
              type="button"
              variant="outline"
              onClick={handleBackToCredentials}
              className="w-full zoom-pop"
              disabled={isLoading}
            >
              Back to Login
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center glowing-bg p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.3 }}>
              <Logo size="lg" showText={false} />
            </motion.div>
          </div>
          <h1 className="text-3xl font-bold glowing-text">Supply Chain Tracker</h1>
          <p className="text-muted-foreground mt-2">Blockchain-powered logistics management</p>
        </div>

        <Card className="p-6 zoom-pop space-y-4">
          <div>
            <h3 className="font-semibold mb-1">Login to Your Account</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Enter your details and role to continue
            </p>
          </div>

          <form onSubmit={handleSendOTP} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                className="zoom-pop"
                data-testid="input-username-login"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Your Role</Label>
              <Select value={role} onValueChange={(value: any) => setRole(value)}>
                <SelectTrigger className="zoom-pop" data-testid="select-role-login">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer">Customer</SelectItem>
                  <SelectItem value="manufacturer">Manufacturer</SelectItem>
                  <SelectItem value="retailer">Retailer</SelectItem>
                  <SelectItem value="supplier">Supplier</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Contact Method</Label>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant={contactMethod === "email" ? "default" : "outline"}
                  className="flex-1 zoom-pop"
                  onClick={() => setContactMethod("email")}
                  data-testid="button-contact-email"
                >
                  Email
                </Button>
                <Button
                  type="button"
                  variant={contactMethod === "phone" ? "default" : "outline"}
                  className="flex-1 zoom-pop"
                  onClick={() => setContactMethod("phone")}
                  data-testid="button-contact-phone"
                >
                  Phone
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact">
                {contactMethod === "email" ? "Email Address" : "Phone Number"}
              </Label>
              <Input
                id="contact"
                type={contactMethod === "email" ? "email" : "tel"}
                placeholder={contactMethod === "email" ? "example@gmail.com" : "+1 (555) 000-0000"}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                disabled={isLoading}
                className="zoom-pop"
                data-testid={`input-${contactMethod}-login`}
              />
            </div>

            {error && <p className="text-xs text-destructive bg-destructive/10 p-2 rounded">{error}</p>}

            <Button
              type="submit"
              className="w-full zoom-pop font-semibold text-base py-2"
              disabled={isLoading || !username || !contact}
              data-testid="button-send-otp-login"
            >
              {isLoading ? "Sending OTP..." : "Send OTP"}
            </Button>
          </form>

          <div className="text-center text-xs text-muted-foreground">
            <p>First time? Create your account on first login with OTP verification</p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
