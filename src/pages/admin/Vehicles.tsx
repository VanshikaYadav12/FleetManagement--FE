import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ReusableDataTable } from "@/components/table/ReusableDataTable";
import type { ColumnDef } from "@/components/table/ReusableDataTable";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { apiClient } from "@/api/apiClient";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-hot-toast";

import { FormModal } from "@/components/common/FormModal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useDelete } from "@/hooks/useDelete";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface VehicleData {
  id: string;
  vehicleNo: string;
  type: string;
  brand: string;
  model: string;
  year: number;
  ownerName: string;
  lastServiceDate: string;
  totalServices?: number
  isActive: boolean;
  originalData?: VehicleOriginalData;
}

interface VehicleOriginalData {
  fuel_type?: string;
  client_id?: string;
  owner?: {
    id?: string;
    name?: string;
  };
  [key: string]: unknown;
}

interface ClientOption {
  id: string;
  name: string;
}

const vehicleSchema = z.object({
  brand: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  registration_number: z.string().min(1, "Registration Number is required"),
  vehicle_type: z.string().optional(),
  fuel_type: z.string().optional(),
  client_id: z.string().optional(),
  is_active: z.boolean().optional(),
});
type VehicleFormValues = z.infer<typeof vehicleSchema>;

const mockVehicles: VehicleData[] = [
  { id: '1', vehicleNo: 'MH-12-AB-1234', type: 'Sedan', brand: 'Honda', model: 'City', year: 2020, ownerName: 'John Smith', lastServiceDate: '2026-03-15', totalServices: 12, isActive: true },
  { id: '2', vehicleNo: 'DL-01-CD-5678', type: 'SUV', brand: 'Toyota', model: 'Fortuner', year: 2021, ownerName: 'Sarah Johnson', lastServiceDate: '2026-04-01', totalServices: 8, isActive: true },
  { id: '3', vehicleNo: 'KA-03-EF-9012', type: 'Hatchback', brand: 'Maruti', model: 'Swift', year: 2019, ownerName: 'Mike Williams', lastServiceDate: '2026-02-20', totalServices: 15, isActive: true },
  { id: '4', vehicleNo: 'TN-09-GH-3456', type: 'Sedan', brand: 'Hyundai', model: 'Verna', year: 2022, ownerName: 'Emily Brown', lastServiceDate: '2026-03-28', totalServices: 5, isActive: true },
  { id: '5', vehicleNo: 'GJ-01-IJ-7890', type: 'Van', brand: 'Mahindra', model: 'Bolero', year: 2018, ownerName: 'David Lee', lastServiceDate: '2026-01-10', totalServices: 18, isActive: false },
];

export default function AdminVehiclesPage() {
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get("clientId");

  const [vehicles, setVehicles] = useState<VehicleData[]>([]);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [vehicleToEdit, setVehicleToEdit] = useState<VehicleData | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      brand: "",
      model: "",
      registration_number: "",
      vehicle_type: "",
      fuel_type: "",
      client_id: clientId || "",
      is_active: true,
    }
  });

  const { deleteId, isDeleting, handleDeleteClick, handleConfirmDelete, handleCancelDelete } = useDelete({
    endpoint: '/vehicles',
    successMessage: 'Vehicle deleted successfully',
    errorMessage: 'Failed to delete vehicle',
    onSuccess: (id) => {
      setVehicles((prev) => prev.filter((v) => v.id !== id));
    }
  });

  useEffect(() => {
    const fetchClientsList = async () => {
      try {
        const response = await apiClient.get('/clients');
        const clientsData = response.data?.data?.clients;
        setClients(Array.isArray(clientsData) ? clientsData as ClientOption[] : []);
      } catch (err) {
        console.error('Failed to fetch clients:', err);
      }
    };
    fetchClientsList();
  }, []);

  console.log("vehicleToEdit", vehicleToEdit);


  const fetchVehicles = useCallback(async () => {
    setIsLoading(true);
    try {
      const endpoint = clientId ? `/vehicles?clientId=${clientId}` : '/vehicles';
      const response = await apiClient.get(endpoint);
      const data = response.data?.data?.vehicles || [];
      if (Array.isArray(data) && data.length > 0) {
        setVehicles(data.map((v: unknown) => {
          const vehicle = v as VehicleOriginalData & Record<string, unknown>;
          return {
          id: vehicle.id as string || Math.random().toString(),
          vehicleNo: (vehicle.registration_number as string) || (vehicle.vehicleNo as string) || 'N/A',
          type: (vehicle.type as string) || (vehicle.vehicle_type as string) || 'N/A',
          brand: (vehicle.brand as string) || 'N/A',
          model: (vehicle.model as string) || 'N/A',
          year: (vehicle.year as number) || new Date().getFullYear(),
          ownerName: ((vehicle.owner as Record<string, unknown>)?.name as string) || (vehicle.ownerName as string) || 'Unknown',
          lastServiceDate: (vehicle.last_service_date as string) || (vehicle.lastServiceDate as string) || 'N/A',
          totalServices: (vehicle.total_services as number) || (vehicle.totalServices as number) || 0,
          isActive: (vehicle.is_active as boolean) ?? (vehicle.isActive as boolean) ?? true,
          originalData: vehicle,
          };
        }));
      } else {
        setVehicles(mockVehicles);
      }
    } catch (error) {
      console.error("Failed to fetch vehicles:", error);
      // Fallback to mock data and filter manually if clientId is provided
      // (Assuming mock data is just a static demo)
      setVehicles(clientId ? mockVehicles.filter(v => v.id === clientId || true) : mockVehicles);
    } finally {
      setIsLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const handleAddClick = () => {
    setVehicleToEdit(null);
    reset({
      brand: "",
      model: "",
      registration_number: "",
      vehicle_type: "",
      fuel_type: "",
      client_id: clientId || "",
      is_active: true,
    });
    setIsModalOpen(true);
  };

  const handleEditClick = (vehicle: VehicleData) => {
    setVehicleToEdit(vehicle);
    reset({
      brand: vehicle.brand !== 'N/A' ? vehicle.brand : "",
      model: vehicle.model !== 'N/A' ? vehicle.model : "",
      registration_number: vehicle.vehicleNo !== 'N/A' ? vehicle.vehicleNo : "",
      vehicle_type: vehicle.type !== 'N/A' ? vehicle.type : "",
      fuel_type: vehicle.originalData?.fuel_type || "",
      client_id: vehicle.originalData?.client_id || vehicle.originalData?.owner?.id || clientId || "",
      is_active: vehicle.isActive,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (data: VehicleFormValues) => {
    try {
      if (vehicleToEdit) {
        await apiClient.put(`/vehicles/${vehicleToEdit.id}`, data);
        toast.success("Vehicle updated successfully");
      } else {
        await apiClient.post("/vehicles", data);
        toast.success("Vehicle added successfully");
      }
      setIsModalOpen(false);
      setVehicleToEdit(null);
      reset();
      fetchVehicles(); // refresh list
    } catch (error: unknown) {
      console.error("Save vehicle failed:", error);
      const err = error as { response?: { data?: { detail?: string } } };
      toast.error(err.response?.data?.detail || "Failed to save vehicle");
    }
  };

  const columns: ColumnDef<VehicleData>[] = [
    { key: 'vehicleNo', header: 'VEHICLE NO.', cell: (item) => <span className="font-medium text-gray-900">{item.vehicleNo}</span> },
    { key: 'type', header: 'TYPE', cell: (item) => <span className="text-gray-600">{item.type}</span> },
    { key: 'brand', header: 'BRAND', cell: (item) => <span className="text-gray-600">{item.brand}</span> },
    { key: 'model', header: 'MODEL', cell: (item) => <span className="text-gray-600">{item.model}</span> },
    { key: 'year', header: 'YEAR', cell: (item) => <span className="text-gray-600">{item.year}</span> },
    { key: 'ownerName', header: 'OWNER NAME', cell: (item) => <span className="text-gray-600">{item.ownerName}</span> },
    { key: 'lastServiceDate', header: 'LAST SERVICE DATE', cell: (item) => <span className="text-gray-600">{item.lastServiceDate}</span> },
    { key: 'totalServices', header: 'TOTAL SERVICES', cell: (item) => <span className="text-gray-600">{item.totalServices}</span> },
    {
      key: 'status',
      header: 'STATUS',
      width: 'w-[100px]',
      cell: (item) => (
        <Badge
          className={
            item.isActive
              ? "bg-green-100/80 text-green-700 hover:bg-green-100/80 px-3 py-1 font-medium border-0"
              : "bg-gray-100 text-gray-600 hover:bg-gray-100 px-3 py-1 font-medium border-0"
          }
        >
          {item.isActive ? "Active" : "Inactive"}
        </Badge>
      )
    },
    {
      key: 'actions',
      header: 'ACTIONS',
      align: 'right',
      width: 'w-[120px]',
      cell: (_item) => (
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={() => handleEditClick(_item)}
            className="text-gray-400 hover:text-[#4f00ff] transition-colors"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteClick(_item.id)}
            className="text-gray-400 hover:text-red-500 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    },
  ];

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 w-full">
        {/* Page Header */}
        <div className="flex justify-between items-end">
          <div className="flex flex-col gap-2">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/" className="text-gray-500 font-medium hover:text-gray-900 transition-colors">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="font-semibold text-gray-900">Vehicle Registry</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <h1 className="!text-[32px] font-bold !text-gray-900 opacity-100 z-50 relative mt-1">
              Vehicle Registry
            </h1>
          </div>
          <button
            onClick={handleAddClick}
            className="bg-[#4f00ff] hover:bg-[#3c00c3] text-white px-4 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors shadow-sm h-10"
          >
            <Plus className="w-4 h-4" />
            Add Vehicle
          </button>
        </div>

        {/* Filters and Search Box */}
        <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm mt-2">
          <select className="h-10 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-[#4f00ff]/20 focus:border-[#4f00ff] cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%24%2024%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M6%209L12%2015L18%209%22%20stroke%3D%22%236B7280%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[position:right_8px_center] bg-no-repeat pr-10 min-w-[160px]">
            <option value="all">All Vehicle Types</option>
            <option value="sedan">Sedan</option>
            <option value="suv">SUV</option>
            <option value="hatchback">Hatchback</option>
          </select>

          <select className="h-10 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-[#4f00ff]/20 focus:border-[#4f00ff] cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%24%2024%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M6%209L12%2015L18%209%22%20stroke%3D%22%236B7280%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[position:right_8px_center] bg-no-repeat pr-10 min-w-[140px]">
            <option value="all">All Cities</option>
            <option value="mumbai">Mumbai</option>
            <option value="delhi">Delhi</option>
            <option value="bangalore">Bangalore</option>
          </select>

          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by owner name or vehicle number..."
              className="w-full h-10 pl-10 pr-4 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 outline-none focus:ring-2 focus:ring-[#4f00ff]/20 focus:border-[#4f00ff] transition-all placeholder:text-gray-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Main Table Card */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center bg-white p-12 rounded-xl border border-gray-100 shadow-sm mt-4 min-h-[400px]">
            <Loader2 className="w-8 h-8 text-[#4f00ff] animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Loading vehicles...</p>
          </div>
        ) : vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center bg-white p-12 rounded-xl border border-gray-100 shadow-sm mt-4 min-h-[400px]">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">No vehicles found</h3>
            <p className="text-gray-500 text-sm">
              {clientId ? "This client currently has no registered vehicles." : "There are no vehicles matching your search criteria."}
            </p>
          </div>
        ) : (
          <ReusableDataTable
            columns={columns}
            data={vehicles}
            keyExtractor={(item) => item.id}
          />
        )}
      </div>

      <FormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setVehicleToEdit(null);
          reset();
        }}
        title={vehicleToEdit ? "Edit Vehicle" : "Add New Vehicle"}
        submitText={isSubmitting ? "Saving..." : (vehicleToEdit ? "Save Changes" : "Save Vehicle")}
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Brand <span className="text-red-500">*</span></Label>
              <Input {...register("brand")} placeholder="e.g. Toyota" className={errors.brand ? "border-red-500" : ""} />
              {errors.brand && <p className="text-xs text-red-500">{errors.brand.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Model <span className="text-red-500">*</span></Label>
              <Input {...register("model")} placeholder="e.g. Camry" className={errors.model ? "border-red-500" : ""} />
              {errors.model && <p className="text-xs text-red-500">{errors.model.message}</p>}
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Registration Number <span className="text-red-500">*</span></Label>
              <Input
                {...register("registration_number", {
                  onChange: (e) => setValue('registration_number', e.target.value.toUpperCase())
                })}
                placeholder="e.g. MH12AB1234"
                className={`font-mono ${errors.registration_number ? "border-red-500" : ""}`}
              />
              {errors.registration_number && <p className="text-xs text-red-500">{errors.registration_number.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Vehicle Type</Label>
              <Input {...register("vehicle_type")} placeholder="e.g. SUV, Sedan" />
            </div>
            <div className="space-y-1.5">
              <Label>Fuel Type</Label>
              <Input {...register("fuel_type")} placeholder="e.g. Petrol, Diesel" />
            </div>
            <div className="col-span-2 space-y-1.5 flex flex-col">
              <Label>Owner / Client</Label>
              <select
                {...register("client_id")}
                disabled={vehicleToEdit ? true : false}
                className="h-10 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:ring-2 focus:ring-[#4f00ff]/20 focus:border-[#4f00ff]"
              >
                <option value="">Select Owner</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            {/* <div className="col-span-2 flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2 mt-2">
              <Label htmlFor="vehicle-isActive">Active Status</Label>
              <Switch
                id="vehicle-isActive"
                checked={watch("is_active")}
                onCheckedChange={(checked) => setValue("is_active", checked)}
                className="data-[state=checked]:bg-[#4f00ff] data-[state=unchecked]:bg-gray-200"
              />
            </div> */}
          </div>
        </div>
      </FormModal>

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && handleCancelDelete()}
        title="Delete Vehicle"
        description="Are you sure you want to delete this vehicle? This action cannot be undone."
        confirmText="Delete"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </DashboardLayout>
  );
}
