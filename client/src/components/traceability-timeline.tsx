import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Leaf, 
  FlaskConical, 
  Package, 
  Truck, 
  Store,
  CheckCircle,
  Clock,
  AlertCircle,
  Calendar,
  User,
  FileText
} from "lucide-react";

interface TraceabilityTimelineProps {
  collectionEvent?: any;
  processingEvents?: any[];
  labTestEvents?: any[];
  manufacturingEvent?: any;
}

interface TimelineEvent {
  id: string;
  type: 'collection' | 'processing' | 'testing' | 'manufacturing' | 'distribution';
  title: string;
  description: string;
  timestamp: Date;
  status: 'completed' | 'in-progress' | 'failed';
  details?: any;
  icon: React.ReactNode;
}

export default function TraceabilityTimeline({ 
  collectionEvent, 
  processingEvents = [], 
  labTestEvents = [], 
  manufacturingEvent 
}: TraceabilityTimelineProps) {
  
  const createTimelineEvents = (): TimelineEvent[] => {
    const events: TimelineEvent[] = [];

    // Collection event
    if (collectionEvent) {
      events.push({
        id: collectionEvent.id,
        type: 'collection',
        title: 'Collection',
        description: `Harvested from ${collectionEvent.isWithinGeofence ? 'authorized' : 'unauthorized'} location`,
        timestamp: new Date(collectionEvent.timestamp),
        status: collectionEvent.isWithinGeofence ? 'completed' : 'failed',
        details: {
          collector: collectionEvent.collectorId,
          quantity: `${collectionEvent.quantity} kg`,
          grade: collectionEvent.qualityGrade,
          location: `${parseFloat(collectionEvent.latitude).toFixed(4)}°, ${parseFloat(collectionEvent.longitude).toFixed(4)}°`
        },
        icon: <Leaf className="w-4 h-4" />
      });
    }

    // Processing events
    processingEvents.forEach((event, index) => {
      events.push({
        id: event.id,
        type: 'processing',
        title: `Processing - ${event.processType || 'Unknown'}`,
        description: `${event.processType || 'Processing'} completed`,
        timestamp: new Date(event.timestamp),
        status: 'completed',
        details: {
          processor: event.processorId,
          inputQuantity: event.inputQuantity ? `${event.inputQuantity} kg` : undefined,
          outputQuantity: event.outputQuantity ? `${event.outputQuantity} kg` : undefined,
          process: event.processType
        },
        icon: <Package className="w-4 h-4" />
      });
    });

    // Lab test events
    labTestEvents.forEach((event, index) => {
      events.push({
        id: event.id,
        type: 'testing',
        title: `Quality Testing - ${event.testType || 'Lab Test'}`,
        description: `Quality testing ${event.complianceStatus || 'completed'}`,
        timestamp: new Date(event.timestamp),
        status: event.complianceStatus === 'passed' ? 'completed' : 
                event.complianceStatus === 'failed' ? 'failed' : 'in-progress',
        details: {
          technician: event.technicianId,
          testType: event.testType,
          status: event.complianceStatus,
          testDate: new Date(event.testDate).toLocaleDateString()
        },
        icon: <FlaskConical className="w-4 h-4" />
      });
    });

    // Manufacturing event
    if (manufacturingEvent) {
      events.push({
        id: manufacturingEvent.id,
        type: 'manufacturing',
        title: 'Manufacturing',
        description: `${manufacturingEvent.productName} produced`,
        timestamp: new Date(manufacturingEvent.timestamp),
        status: 'completed',
        details: {
          manufacturer: manufacturingEvent.manufacturerId,
          product: manufacturingEvent.productName,
          productType: manufacturingEvent.productType,
          quantity: `${manufacturingEvent.quantity} units`,
          qrCode: manufacturingEvent.qrCode
        },
        icon: <Store className="w-4 h-4" />
      });
    }

    // Sort events by timestamp
    return events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  };

  const timelineEvents = createTimelineEvents();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'in-progress':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (timelineEvents.length === 0) {
    return (
      <div className="text-center py-8" data-testid="timeline-empty">
        <Package className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">No supply chain events found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="traceability-timeline">
      <div className="relative">
        {timelineEvents.map((event, index) => (
          <div 
            key={event.id} 
            className="relative flex items-start space-x-3 pb-6"
            data-testid={`timeline-event-${event.type}-${index}`}
          >
            {/* Timeline line */}
            {index < timelineEvents.length - 1 && (
              <div className="absolute left-4 top-8 w-0.5 h-full bg-border"></div>
            )}
            
            {/* Event icon */}
            <div 
              className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${
                event.status === 'completed' ? 'bg-green-100 text-green-600' :
                event.status === 'in-progress' ? 'bg-yellow-100 text-yellow-600' :
                'bg-red-100 text-red-600'
              }`}
            >
              {event.icon}
            </div>

            {/* Event content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-foreground" data-testid={`event-title-${index}`}>
                  {event.title}
                </h4>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(event.status)}
                  <Badge className={getStatusColor(event.status)} data-testid={`event-status-${index}`}>
                    {event.status === 'completed' ? '✓' : 
                     event.status === 'in-progress' ? '●' : '✗'}
                  </Badge>
                </div>
              </div>

              <p className="text-xs text-muted-foreground mb-2" data-testid={`event-description-${index}`}>
                {event.description}
              </p>

              <div className="flex items-center space-x-4 text-xs text-muted-foreground mb-3">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3" />
                  <span data-testid={`event-date-${index}`}>
                    {event.timestamp.toLocaleDateString()} • {event.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {/* Event details */}
              {event.details && (
                <div className="bg-muted/30 rounded-lg p-3 space-y-2" data-testid={`event-details-${index}`}>
                  {Object.entries(event.details).map(([key, value]) => 
                    value && (
                      <div key={key} className="flex justify-between text-xs">
                        <span className="text-muted-foreground capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}:
                        </span>
                        <span className="font-medium" data-testid={`event-detail-${key}-${index}`}>
                          {value.toString()}
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}

              {/* Action buttons for certain events */}
              {(event.type === 'testing' && event.details?.status === 'passed') && (
                <div className="mt-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    data-testid={`button-view-certificate-${index}`}
                  >
                    <FileText className="w-3 h-3 mr-1" />
                    View Certificate
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-muted/30 rounded-lg p-4 mt-6">
        <h4 className="font-medium text-foreground mb-3">Supply Chain Summary</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-lg font-bold text-foreground">{timelineEvents.length}</p>
            <p className="text-xs text-muted-foreground">Total Events</p>
          </div>
          <div>
            <p className="text-lg font-bold text-green-600">
              {timelineEvents.filter(e => e.status === 'completed').length}
            </p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
          <div>
            <p className="text-lg font-bold text-yellow-600">
              {timelineEvents.filter(e => e.status === 'in-progress').length}
            </p>
            <p className="text-xs text-muted-foreground">In Progress</p>
          </div>
          <div>
            <p className="text-lg font-bold text-red-600">
              {timelineEvents.filter(e => e.status === 'failed').length}
            </p>
            <p className="text-xs text-muted-foreground">Failed</p>
          </div>
        </div>
      </div>
    </div>
  );
}
