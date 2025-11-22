import { AnalyticsChart } from "@/components/AnalyticsChart";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function Analytics() {
  const salesData = [
    { name: "Jan", value: 4000 },
    { name: "Feb", value: 3000 },
    { name: "Mar", value: 5000 },
    { name: "Apr", value: 4500 },
    { name: "May", value: 6000 },
    { name: "Jun", value: 5500 },
  ];

  const revenueData = [
    { name: "Jan", value: 120000 },
    { name: "Feb", value: 98000 },
    { name: "Mar", value: 155000 },
    { name: "Apr", value: 142000 },
    { name: "May", value: 189000 },
    { name: "Jun", value: 176000 },
  ];

  const shipmentsData = [
    { name: "Week 1", value: 145 },
    { name: "Week 2", value: 189 },
    { name: "Week 3", value: 167 },
    { name: "Week 4", value: 203 },
  ];

  const statusData = [
    { name: "Delivered", value: 15672 },
    { name: "In Transit", value: 1243 },
    { name: "Pending", value: 456 },
    { name: "Delayed", value: 89 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-4xl font-bold mb-2">Analytics</h1>
        <p className="text-muted-foreground">Track your supply chain performance and trends</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
          <p className="text-3xl font-bold">₹8.64L</p>
          <p className="text-xs text-green-600 mt-1">↑ 12.5% from last month</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-muted-foreground mb-1">Active Shipments</p>
          <p className="text-3xl font-bold">1,243</p>
          <p className="text-xs text-green-600 mt-1">↑ 8.2% from last week</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-muted-foreground mb-1">Avg. Delivery Time</p>
          <p className="text-3xl font-bold">3.2 days</p>
          <p className="text-xs text-green-600 mt-1">↓ 0.5 days faster</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-muted-foreground mb-1">Customer Satisfaction</p>
          <p className="text-3xl font-bold">4.8/5</p>
          <p className="text-xs text-green-600 mt-1">↑ 0.2 points</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnalyticsChart
          title="Monthly Sales"
          data={salesData}
          type="bar"
          dataKey="value"
        />
        <AnalyticsChart
          title="Revenue Trend"
          data={revenueData}
          type="line"
          dataKey="value"
        />
        <AnalyticsChart
          title="Weekly Shipments"
          data={shipmentsData}
          type="bar"
          dataKey="value"
        />
        <AnalyticsChart
          title="Shipment Status Distribution"
          data={statusData}
          type="bar"
          dataKey="value"
        />
      </div>
    </motion.div>
  );
}
