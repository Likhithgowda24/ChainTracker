import { ChatWidget } from "@/components/ChatWidget";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function Support() {
  const tickets = [
    {
      id: "1",
      title: "Order Tracking Issue",
      customer: "John Doe",
      status: "open",
      priority: "high",
      created: "2 hours ago",
    },
    {
      id: "2",
      title: "Delivery Delay",
      customer: "Jane Smith",
      status: "in-progress",
      priority: "medium",
      created: "5 hours ago",
    },
    {
      id: "3",
      title: "Product Quality Concern",
      customer: "Bob Johnson",
      status: "resolved",
      priority: "low",
      created: "1 day ago",
    },
  ];

  const messages = [
    {
      id: "1",
      sender: "customer" as const,
      content: "Hi, I need help tracking my order SCT-2024-001",
      timestamp: "10:30 AM",
    },
    {
      id: "2",
      sender: "admin" as const,
      content: "Hello! I'll help you with that. Let me check the status.",
      timestamp: "10:31 AM",
    },
  ];

  const statusColors = {
    open: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
    "in-progress": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
    resolved: "bg-green-500/10 text-green-700 dark:text-green-400",
  };

  const priorityColors = {
    high: "bg-red-500/10 text-red-700 dark:text-red-400",
    medium: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
    low: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-4xl font-bold mb-2">Support</h1>
        <p className="text-muted-foreground">Manage customer support tickets and conversations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Support Tickets</h2>
          {tickets.map((ticket) => (
            <Card
              key={ticket.id}
              className="p-4 hover-elevate cursor-pointer"
              onClick={() => console.log("Ticket clicked:", ticket.id)}
              data-testid={`card-ticket-${ticket.id}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{ticket.title}</h3>
                  <p className="text-sm text-muted-foreground">{ticket.customer}</p>
                </div>
                <Badge className={priorityColors[ticket.priority as keyof typeof priorityColors]}>
                  {ticket.priority}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <Badge className={statusColors[ticket.status as keyof typeof statusColors]}>
                  {ticket.status.replace("-", " ")}
                </Badge>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {ticket.created}
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4">Live Chat</h2>
          <div className="relative">
            <Card className="p-4 bg-muted/50 text-center">
              <MessageSquare className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground">
                Select a ticket to view the conversation
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Chat widget will appear in the bottom-right corner
              </p>
            </Card>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
