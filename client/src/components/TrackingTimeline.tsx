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
  delivered: CheckCircle,
  default: MapPin,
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

  return (
    <div className="space-y-8" data-testid="timeline-tracking">
      {events.map((event, index) => {
        const Icon = statusIcons[event.status as keyof typeof statusIcons] || statusIcons.default;
        const isLast = index === events.length - 1;

        return (
          <div key={event.id} className="relative pl-8 pb-8" data-testid={`timeline-event-${event.id}`}>
            {!isLast && (
              <div className="absolute left-3 top-6 w-0.5 h-full bg-border" />
            )}
            
            <div
              className={`absolute left-0 top-0 rounded-full border-4 border-background ${
                event.isActive
                  ? "w-8 h-8 bg-primary animate-pulse"
                  : "w-6 h-6 bg-muted"
              } flex items-center justify-center`}
            >
              <Icon className={`${event.isActive ? "h-4 w-4 text-primary-foreground" : "h-3 w-3 text-muted-foreground"}`} />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{event.status}</p>
                <p className="text-xs font-mono text-muted-foreground">{event.timestamp}</p>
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
  );
}
