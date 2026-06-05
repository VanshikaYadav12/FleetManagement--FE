import { Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormModal } from "@/components/common/FormModal";

interface Service {
  id: string;
  service_name: string;
  service_type_id: string;
  status: string;
}

interface ServicesModalProps {
  isOpen: boolean;
  onClose: () => void;
  services: Service[];
  onMarkCompleted: (service: Service) => void;
  isUpdating?: boolean;
  updatingServiceId?: string | null;
  clientName?: string;
  vehicleName?: string;
  vehicleRegistration?: string;
}

const getStatusBadgeClass = (status: string) => {
  switch (status.toLowerCase()) {
    case "pending":
      return "bg-yellow-100 text-yellow-700";
    case "on_hold":
      return "bg-orange-100 text-orange-700";
    case "completed":
      return "bg-green-100 text-green-700";
    case "waiting_for_approval":
      return "bg-blue-100 text-blue-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const normaliseStatus = (status: string) =>
  status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const ServicesModal = ({
  isOpen,
  onClose,
  services,
  onMarkCompleted,
  isUpdating,
  updatingServiceId,
  clientName,
  vehicleName,
  vehicleRegistration,
}: ServicesModalProps) => {
  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title="Services"
      viewOnly={true}
    >
      {(clientName || vehicleName) && (
        <div className="flex flex-wrap gap-x-6 gap-y-1.5 bg-gray-50 rounded-lg px-4 py-3 -mt-2">
          {clientName && (
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Client</p>
              <p className="text-xs text-gray-700">{clientName}</p>
            </div>
          )}
          {vehicleName && (
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Vehicle</p>
              <p className="text-xs font-medium text-gray-700">
                {vehicleName}
                {vehicleRegistration && (
                  <span className="ml-1 text-gray-400 font-mono">{vehicleRegistration}</span>
                )}
              </p>
            </div>
          )}
        </div>
      )}
      {services.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <Wrench className="h-8 w-8 text-gray-200 mb-2" />
          <p className="text-sm text-gray-400">No services available</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {services.map((service, idx) => {
            const name = service.service_name || `Service ${idx + 1}`;
            return (
              <div
                key={service.id}
                className="flex items-center justify-between gap-3 px-4 py-3 bg-white border border-gray-100 rounded-lg hover:border-[#ebe8ff] transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-6 h-6 bg-[#f0ebff] rounded flex items-center justify-center shrink-0">
                    <Wrench className="h-3 w-3 text-[#4f00ff]" />
                  </div>
                  <p className="text-sm font-medium text-gray-800 truncate capitalize">{name}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(service.status)}`}
                  >
                    {normaliseStatus(service.status)}
                  </span>
                  {service.status.toLowerCase() !== "completed" && (
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white h-6 text-xs px-2 cursor-pointer"
                      disabled={Boolean(isUpdating && updatingServiceId === service.id)}
                      onClick={() => onMarkCompleted(service)}
                    >
                      {isUpdating && updatingServiceId === service.id
                        ? "Updating..."
                        : "Mark as Completed"}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </FormModal>
  );
};

export default ServicesModal;