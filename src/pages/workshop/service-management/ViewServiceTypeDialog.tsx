import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { capitalizeText } from "@/lib/utils";

interface ServiceTypeDetails {
  id: string;
  name: string;
  description: string;
  estimated_duration_hours: number;
  service_cost: number;
  category: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

interface ViewServiceTypeDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly serviceData: ServiceTypeDetails | null;
  readonly isLoading?: boolean;
}

export function ViewServiceTypeDialog({
  open,
  onOpenChange,
  serviceData,
  isLoading = false,
}: ViewServiceTypeDialogProps) {
  const renderContent = () => {
    if (isLoading) {
      return <div className="py-8 text-center text-gray-500">Loading...</div>;
    }
    
    if (!serviceData) {
      return <div className="py-8 text-center text-gray-500">No data available</div>;
    }
    
    return (
      <div className="grid gap-6 py-4">{/* Service Name and Status */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500 mb-1">Service Name</p>
                <p className="text-lg font-semibold text-gray-900">{capitalizeText(serviceData.name)}</p>
              </div>
              <Badge 
                variant={serviceData.is_active ? "default" : "secondary"}
                className={serviceData.is_active ? "bg-green-500 hover:bg-green-600" : "bg-gray-400"}
              >
                {serviceData.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>

            {/* Description */}
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Description</p>
              <p className="text-gray-900">{capitalizeText(serviceData.description)}</p>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-2 gap-6">
              {/* Category */}
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Category</p>
                <p className="text-gray-900">{capitalizeText(serviceData.category)}</p>
              </div>

              {/* Service Cost */}
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Service Cost</p>
                <p className="text-gray-900 font-semibold">₹{serviceData.service_cost.toLocaleString()}</p>
              </div>

              {/* Estimated Duration */}
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Estimated Duration</p>
                <p className="text-gray-900">{serviceData.estimated_duration_hours} hours</p>
              </div>
            </div>

            {/* Timestamps (if available) */}
            {serviceData.updated_at && (
              <div className="pt-4 border-t">
                <p className="text-sm font-medium text-gray-500 mb-1">Last Updated</p>
                <p className="text-gray-900 text-sm">
                  {new Date(serviceData.updated_at).toLocaleString()}
                </p>
              </div>
            )}
          </div>
    );
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Service Type Details</DialogTitle>
          <DialogDescription>
            View complete information about this service type
          </DialogDescription>
        </DialogHeader>
        
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
