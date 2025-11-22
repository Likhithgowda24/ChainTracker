import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { TutorialWrapper } from "@/components/TutorialWrapper";
import { AppSidebar } from "@/components/AppSidebar";
import { TopBar } from "@/components/TopBar";
import { PrimeAIWidget } from "@/components/PrimeAIWidget";
import Dashboard from "@/pages/Dashboard";
import ProductTracking from "@/pages/ProductTracking";
import Shop from "@/pages/Shop";
import Customers from "@/pages/Customers";
import Analytics from "@/pages/Analytics";
import Support from "@/pages/Support";
import Profile from "@/pages/Profile";
import Auth from "@/pages/Auth";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/track" component={ProductTracking} />
      <Route path="/shop" component={Shop} />
      <Route path="/customers" component={Customers} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/support" component={Support} />
      <Route path="/profile" component={Profile} />
      <Route path="/settings" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const mockUser = {
    name: "likhithgowda581",
    email: "likhithgowda263@gmail.com",
  };

  const mockNotifications = [
    {
      id: "1",
      type: "order" as const,
      title: "New Order Placed",
      message: "Order #SCT-2024-001 has been placed",
      time: "2 min ago",
      read: false,
    },
    {
      id: "2",
      type: "support" as const,
      title: "Support Ticket",
      message: "Customer raised a support ticket",
      time: "15 min ago",
      read: false,
    },
  ];

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <TutorialWrapper>
              <div className="flex h-screen w-screen glowing-bg overflow-hidden">
                <AppSidebar />
                <div className="flex flex-col flex-1 overflow-hidden">
                  <TopBar
                    user={mockUser}
                    notifications={mockNotifications}
                    onSearch={(query) => console.log("Search:", query)}
                    onLogout={() => console.log("Logout")}
                  />
                  <main className="flex-1 overflow-auto">
                    <div className="p-8 h-full">
                      <Router />
                    </div>
                  </main>
                </div>
              </div>
              <PrimeAIWidget />
            </TutorialWrapper>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
