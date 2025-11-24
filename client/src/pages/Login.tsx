import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type AuthMode = "login" | "signup";

export default function Login() {
  const { toast } = useToast();
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"customer" | "manufacturer" | "retailer" | "supplier" | "admin">("customer");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("userId", data.user.id);
        localStorage.setItem("role", data.user.role);
        localStorage.setItem("username", data.user.username);
        localStorage.setItem("email", data.user.email);
        toast({ title: "Success", description: "Login successful!" });
        setTimeout(() => {
          window.location.href = "/";
        }, 800);
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Error logging in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, role }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("userId", data.user.id);
        localStorage.setItem("role", data.user.role);
        localStorage.setItem("username", data.user.username);
        localStorage.setItem("email", data.user.email);
        toast({ title: "Success", description: "Account created successfully!" });
        setTimeout(() => {
          window.location.href = "/";
        }, 800);
      } else {
        setError(data.error || "Signup failed");
      }
    } catch (err) {
      console.error("Signup error:", err);
      setError("Error signing up. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignupAndLogin = async (e: React.FormEvent) => {
    // Reuse signup but set the flag
    await handleSignup(e);
  };


  return (
    <div className="min-h-screen flex items-center justify-center glowing-bg p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-4">
          <div className="flex justify-center mb-2">
            <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.3 }}>
              <Logo size="md" showText={false} />
            </motion.div>
          </div>
          <h1 className="text-2xl font-bold glowing-text">Supply Chain Tracker</h1>
          <p className="text-xs text-muted-foreground mt-1">Blockchain-powered logistics</p>
        </div>

        <Card className="p-4 zoom-pop space-y-2">
          <div className="flex gap-2 mb-2">
            <Button
              type="button"
              variant={mode === "login" ? "default" : "outline"}
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className="flex-1 text-sm"
              size="sm"
              data-testid="button-mode-login"
            >
              Login
            </Button>
            <Button
              type="button"
              variant={mode === "signup" ? "default" : "outline"}
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className="flex-1 text-sm"
              size="sm"
              data-testid="button-mode-signup"
            >
              Sign Up
            </Button>
          </div>

          <form onSubmit={mode === "login" ? handleLogin : handleSignup} className="space-y-2">
            {mode === "signup" && (
              <div className="space-y-1">
                <Label htmlFor="username" className="text-xs">Username</Label>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <Input
                    id="username"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={isLoading}
                    className="text-sm h-8 hover:border-primary/50 transition-colors"
                    data-testid="input-username"
                    required={mode === "signup"}
                  />
                </motion.div>
              </div>
            )}

            <div className="space-y-1">
              <Label htmlFor="email" className="text-xs">Email</Label>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                <Input
                  id="email"
                  type="email"
                  placeholder="example@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="text-sm h-8 hover:border-primary/50 transition-colors"
                  data-testid="input-email"
                  required
                />
              </motion.div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="password" className="text-xs">Password</Label>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="text-sm h-8 hover:border-primary/50 transition-colors"
                  data-testid="input-password"
                  required
                />
              </motion.div>
            </div>

            {mode === "signup" && (
              <>
                <div className="space-y-1">
                  <Label htmlFor="confirmPassword" className="text-xs">Confirm Password</Label>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isLoading}
                      className="text-sm h-8 hover:border-primary/50 transition-colors"
                      data-testid="input-confirm-password"
                      required
                    />
                  </motion.div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="role" className="text-xs">Role</Label>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    <select 
                      id="role"
                      value={role} 
                      onChange={(e) => setRole(e.target.value as any)}
                      disabled={isLoading}
                      className="w-full px-3 py-1 text-sm border border-input rounded-md bg-background text-foreground h-8 cursor-pointer hover:border-primary/50 transition-colors"
                      data-testid="select-role"
                    >
                      <option value="customer">Customer</option>
                      <option value="manufacturer">Manufacturer</option>
                      <option value="retailer">Retailer</option>
                      <option value="supplier">Supplier</option>
                      <option value="admin">Admin</option>
                    </select>
                  </motion.div>
                </div>
              </>
            )}

            {error && <p className="text-xs text-destructive bg-destructive/10 p-1 rounded">{error}</p>}

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <Button
                type="submit"
                className="w-full font-semibold text-sm"
                size="sm"
                disabled={isLoading}
                data-testid={mode === "login" ? "button-login" : "button-signup"}
              >
                {isLoading 
                  ? (mode === "login" ? "Logging in..." : "Creating...") 
                  : (mode === "login" ? "Login" : "Create Account")
                }
              </Button>
            </motion.div>
          </form>

          <div className="text-center text-xs text-muted-foreground mt-2">
            <p>
              {mode === "login" 
                ? "No account? Click Sign Up" 
                : "Have account? Click Login"
              }
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
