import { MapPin, Package, Truck, CheckCircle, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface TrackingEvent {
  id: string;
  status: string;
  location: string;
  timestamp: string;
  txHash?: string;
  metadata?: string;
  isActive?: boolean;
}

interface TrackingTimelineProps {
  events: TrackingEvent[];
}

const statusIcons = {
  ordered: Package,
  "in-transit": Truck,
  shipped: Truck,
  delivered: CheckCircle,
  default: MapPin,
};

const routeStages = ["ordered", "in-transit", "shipped", "delivered"];
const stageLabels = {
  ordered: "Order Placed",
  "in-transit": "In Transit",
  shipped: "Shipped",
  delivered: "Delivered",
};

export function TrackingTimeline({ events }: TrackingTimelineProps) {
  const { toast } = useToast();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Transaction hash copied to clipboard",
    });
  };

  // Determine current stage index
  const currentStageIndex = Math.max(
    0,
    routeStages.findIndex(stage => 
      events.some(e => e.status.toLowerCase().includes(stage))
    )
  );

  return (
    <div className="space-y-8" data-testid="timeline-tracking">
      {/* Route Map */}
      <div className="bg-gradient-to-r from-primary/5 to-accent/5 rounded-lg p-8">
        <h3 className="text-sm font-semibold mb-6 text-muted-foreground">SHIPMENT ROUTE</h3>
        <div className="flex items-center justify-between gap-2">
          {routeStages.map((stage, index) => {
            const Icon = statusIcons[stage as keyof typeof statusIcons] || statusIcons.default;
            const isActive = index <= currentStageIndex;
            const isCurrentStage = index === currentStageIndex;

            return (
              <div key={stage} className="flex flex-col items-center flex-1">
                {/* Stage Circle */}
                <div
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                    isActive
                      ? isCurrentStage
                        ? "border-primary bg-primary text-primary-foreground shadow-lg scale-110"
                        : "border-green-500 bg-green-500/10 text-green-600 dark:text-green-400"
                      : "border-muted-foreground bg-muted text-muted-foreground"
                  }`}
                  data-testid={`route-stage-${stage}`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                {/* Stage Label */}
                <p
                  className={`text-xs font-semibold mt-2 text-center transition-colors duration-300 ${
                    isActive
                      ? "text-primary dark:text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {stageLabels[stage as keyof typeof stageLabels]}
                </p>

                {/* Connector Line */}
                {index < routeStages.length - 1 && (
                  <div
                    className={`absolute h-1 transition-all duration-300 ${
                      isActive && index < currentStageIndex
                        ? "bg-gradient-to-r from-green-500 to-green-400"
                        : isActive && index === currentStageIndex
                        ? "bg-gradient-to-r from-primary to-accent"
                        : "bg-border"
                    }`}
                    style={{
                      width: "calc(25% - 24px)",
                      left: `calc(12.5% + 24px + ${index * 25}%)`,
                      top: "24px",
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Events Timeline */}
      <div>
        <h3 className="text-sm font-semibold mb-4 text-muted-foreground">TRACKING DETAILS</h3>
        <div className="space-y-6">
          {events.map((event, index) => {
            const Icon = statusIcons[event.status as keyof typeof statusIcons] || statusIcons.default;
            const isLast = index === events.length - 1;

            return (
              <div
                key={event.id}
                className="relative pl-8 pb-6"
                data-testid={`timeline-event-${event.id}`}
              >
                {!isLast && (
                  <div className="absolute left-3 top-6 w-0.5 h-full bg-border" />
                )}

                <div
                  className={`absolute left-0 top-0 rounded-full border-4 border-background ${
                    event.isActive
                      ? "w-8 h-8 bg-primary animate-pulse shadow-lg shadow-primary/50"
                      : "w-6 h-6 bg-muted"
                  } flex items-center justify-center transition-all duration-300`}
                >
                  <Icon
                    className={`${
                      event.isActive
                        ? "h-4 w-4 text-primary-foreground"
                        : "h-3 w-3 text-muted-foreground"
                    }`}
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold capitalize">{event.status}</p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {event.timestamp}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">{event.location}</p>

                  {event.txHash && (
                    <div className="flex items-center gap-2 mt-2 p-2 bg-muted rounded-md">
                      <p className="text-xs font-mono truncate flex-1" title={event.txHash}>
                        TX: {event.txHash}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => copyToClipboard(event.txHash!)}
                        data-testid={`button-copy-tx-${event.id}`}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  )}

                  {event.metadata && (
                    <p className="text-xs text-muted-foreground mt-1">{event.metadata}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
