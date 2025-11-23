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
      <div className="bg-gradient-to-br from-blue-50/30 via-purple-50/20 to-accent/10 dark:from-blue-950/20 dark:via-purple-950/10 dark:to-accent/10 rounded-xl p-12 border border-primary/10 relative overflow-hidden">
        {/* Background map pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.3) 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }} />
        </div>

        <div className="relative z-10">
          <h3 className="text-xs font-bold mb-8 text-muted-foreground tracking-widest">📍 DELIVERY ROUTE</h3>

          {/* SVG Path for curved route */}
          <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ height: "200px" }}>
            {/* Curved paths between stages */}
            {routeStages.map((stage, index) => {
              if (index === routeStages.length - 1) return null;

              const isCompleted = index < currentStageIndex;
              const isActive = index === currentStageIndex;
              const startX = (index * 25) + 12.5;
              const endX = ((index + 1) * 25) + 12.5;

              return (
                <path
                  key={`path-${index}`}
                  d={`M ${startX}% 50 Q ${(startX + endX) / 2}% 20, ${endX}% 50`}
                  stroke={isCompleted ? "#22c55e" : isActive ? "url(#routeGradient)" : "#d1d5db"}
                  strokeWidth={isCompleted || isActive ? 3 : 2}
                  fill="none"
                  strokeLinecap="round"
                  className={isCompleted || isActive ? "transition-all duration-300" : ""}
                />
              );
            })}

            {/* Gradient for active path */}
            <defs>
              <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="currentColor" className="text-primary" />
                <stop offset="100%" stopColor="currentColor" className="text-accent" />
              </linearGradient>
            </defs>
          </svg>

          {/* Stage Markers */}
          <div className="flex items-center justify-between gap-2 relative z-20" style={{ paddingTop: "40px" }}>
            {routeStages.map((stage, index) => {
              const Icon = statusIcons[stage as keyof typeof statusIcons] || statusIcons.default;
              const isCompleted = index < currentStageIndex;
              const isCurrentStage = index === currentStageIndex;
              const isActive = index <= currentStageIndex;

              return (
                <div key={stage} className="flex flex-col items-center flex-1">
                  {/* Map Pin Marker */}
                  <div className="relative mb-4">
                    <div
                      className={`transition-all duration-300 transform ${
                        isCurrentStage ? "scale-125" : "scale-100"
                      }`}
                    >
                      {/* Pin shadow */}
                      <div
                        className={`absolute inset-0 rounded-full blur-lg transition-all duration-300 ${
                          isCurrentStage
                            ? "bg-primary shadow-lg scale-150"
                            : isCompleted
                            ? "bg-green-500 scale-125"
                            : "bg-gray-300 scale-100"
                        }`}
                      />

                      {/* Main pin */}
                      <div
                        className={`relative w-14 h-14 rounded-full border-4 border-background flex items-center justify-center transition-all duration-300 ${
                          isCurrentStage
                            ? "bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-xl"
                            : isCompleted
                            ? "bg-gradient-to-br from-green-400 to-green-500 text-white"
                            : "bg-muted text-muted-foreground"
                        }`}
                        data-testid={`route-stage-${stage}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>

                    {/* Active pulse ring */}
                    {isCurrentStage && (
                      <div className="absolute inset-0 rounded-full border-2 border-primary animate-pulse" style={{ width: "56px", height: "56px" }} />
                    )}
                  </div>

                  {/* Stage Label and Status */}
                  <div className="text-center">
                    <p
                      className={`text-sm font-bold transition-colors duration-300 ${
                        isActive
                          ? "text-primary dark:text-primary"
                          : "text-muted-foreground"
                      }`}
                    >
                      {stageLabels[stage as keyof typeof stageLabels]}
                    </p>
                    {isCurrentStage && (
                      <p className="text-xs text-primary font-semibold mt-1">In Progress</p>
                    )}
                    {isCompleted && (
                      <p className="text-xs text-green-600 dark:text-green-400 font-semibold mt-1">Completed</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Detailed Events Timeline */}
      <div>
        <h3 className="text-sm font-semibold mb-4 text-muted-foreground">📋 TRACKING DETAILS</h3>
        <div className="space-y-6">
          {events.map((event, index) => {
            const Icon = statusIcons[event.status as keyof typeof statusIcons] || statusIcons.default;
            const isLast = index === events.length - 1;

            return (
              <div
                key={event.id}
                className="relative pl-8 pb-6 border-l-2 border-primary/30 hover:border-primary/60 transition-colors duration-300"
                data-testid={`timeline-event-${event.id}`}
              >
                <div
                  className={`absolute -left-4 top-0 rounded-full border-4 border-background ${
                    event.isActive
                      ? "w-8 h-8 bg-gradient-to-br from-primary to-accent animate-pulse shadow-lg shadow-primary/50"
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

                <div className="space-y-2 bg-muted/30 hover:bg-muted/50 transition-colors duration-300 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold capitalize text-primary">{event.status}</p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {event.timestamp}
                    </p>
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">{event.location}</p>
                  </div>

                  {event.txHash && (
                    <div className="flex items-center gap-2 mt-3 p-2 bg-background rounded border border-primary/20">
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
                    <p className="text-xs text-muted-foreground mt-2 italic">{event.metadata}</p>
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
