import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AgGridTable } from "@/components/table/AgGridTable";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, Trash2, MoreVertical, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { capitalizeText } from "@/lib/utils";
import { FormModal } from "@/components/common/FormModal";
import { DeleteServiceTypeDialog } from "./DeleteServiceTypeDialog";
import { ViewServiceTypeDialog } from "./ViewServiceTypeDialog";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  createServiceType,
  deleteServiceType,
  fetchServiceTypeById,
  fetchServiceTypes,
  updateServiceType,
  type ServiceType,
  type ServiceTypePayload,
} from "@/api/workshop/serviceManagement";

type ServiceManagementData = ServiceType;

// Validation schema
const serviceTypeSchema = z.object({
  name: z.string()
    .min(1, "Service name is required")
    .max(100, "Service name cannot be too long (max 100 characters)")
    .refine((val) => {
      const trimmed = val.trim();
      return /^[a-zA-Z0-9\s-]+$/.test(trimmed);
    }, {
      message: "Service name can only contain letters, numbers, spaces, and hyphens"
    })
    .refine((val) => {
      const trimmed = val.trim();
      return /[a-zA-Z]/.test(trimmed);
    }, {
      message: "Service name must contain at least one letter"
    }),
  description: z.string()
    .min(1, "Description is required")
    .max(500, "Description cannot be too long (max 500 characters)"),
  estimated_duration_hours: z.number()
    .min(0.5, "Duration must be at least 0.5 hours")
    .max(100, "Duration cannot exceed 100 hours"),
  service_cost: z.number()
    .min(0, "Cost must be a positive number")
    .max(1000000, "Cost cannot be too high"),
  category: z.string()
    .min(1, "Category is required")
    .max(50, "Category cannot be too long (max 50 characters)"),
  is_active: z.boolean(),
});

const SERVICE_TYPES_QUERY_KEY = "service-types";
const SERVICE_TYPE_DETAILS_QUERY_KEY = "service-type-details";

export default function ServiceManagement() {
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState<ServiceManagementData | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  // Form modal states
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState<ServiceManagementData | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    estimated_duration_hours: 1,
    service_cost: 100,
    category: "",
    is_active: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: [SERVICE_TYPES_QUERY_KEY, currentPage, pageSize, statusFilter],
    queryFn: () => fetchServiceTypes({
      page: currentPage,
      pageSize,
      statusFilter,
    }),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
  });

  const {
    data: serviceToView,
    isLoading: isLoadingDetails,
  } = useQuery({
    queryKey: [SERVICE_TYPE_DETAILS_QUERY_KEY, selectedServiceId],
    queryFn: () => fetchServiceTypeById(selectedServiceId ?? ""),
    enabled: viewDialogOpen && Boolean(selectedServiceId),
  });

  const serviceManagement = data?.serviceTypes ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const refreshData = async () => {
    await queryClient.invalidateQueries({ queryKey: [SERVICE_TYPES_QUERY_KEY] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      updateServiceType(id, { is_active }),
    onSuccess: async (_, variables) => {
      toast.success(`Service type ${variables.is_active ? 'activated' : 'deactivated'} successfully!`);
      await refreshData();
    },
    onError: (error) => {
      console.error("Failed to update service type status:", error);
      toast.error('Failed to update status. Please try again.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (serviceId: string) => deleteServiceType(serviceId),
    onSuccess: async () => {
      setDeleteDialogOpen(false);
      setServiceToDelete(null);
      await refreshData();
      toast.success('Service type deleted successfully!');
    },
    onError: (error) => {
      console.error("Failed to delete service type:", error);
      toast.error('Failed to delete service type. Please try again.');
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload: ServiceTypePayload) => createServiceType(payload),
    onSuccess: async () => {
      toast.success('Service type created successfully!');
      setFormModalOpen(false);
      setFormData({
        name: "",
        description: "",
        estimated_duration_hours: 1,
        service_cost: 100,
        category: "",
        is_active: true,
      });
      setErrors({});
      setTouchedFields({});
      setServiceToEdit(null);
      await refreshData();
    },
    onError: (error) => {
      console.error("Failed to create service type:", error);
      toast.error('Failed to create service type. Please try again.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ serviceId, payload }: { serviceId: string; payload: ServiceTypePayload }) =>
      updateServiceType(serviceId, payload),
    onSuccess: async () => {
      toast.success('Service type updated successfully!');
      setFormModalOpen(false);
      setFormData({
        name: "",
        description: "",
        estimated_duration_hours: 1,
        service_cost: 100,
        category: "",
        is_active: true,
      });
      setErrors({});
      setTouchedFields({});
      setServiceToEdit(null);
      await refreshData();
    },
    onError: (error) => {
      console.error("Failed to update service type:", error);
      toast.error('Failed to update service type. Please try again.');
    },
  });

  const toggleStatus = async (id: string, currentStatus: boolean) => {
    // Check if the service is predefined
    const service = serviceManagement.find(s => s.id === id);
    if (service?.is_predefined) {
      toast.error('Cannot modify predefined service types.');
      return;
    }

    statusMutation.mutate({ id, is_active: !currentStatus });
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1); // Reset to first page when filter changes
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleDeleteClick = (service: ServiceManagementData) => {
    setServiceToDelete(service);
    setDeleteDialogOpen(true);
  };

  const handleEditClick = (service: ServiceManagementData) => {
    setIsEditMode(true);
    setServiceToEdit(service);
    setFormData({
      name: service.name,
      description: service.description,
      estimated_duration_hours: service.estimated_duration_hours,
      service_cost: service.service_cost,
      category: service.category,
      is_active: service.is_active,
    });
    setTouchedFields({
      name: true,
      description: true,
      estimated_duration_hours: true,
      service_cost: true,
      category: true,
    });
    setFormModalOpen(true);
  };

  const handleViewClick = async (serviceId: string) => {
    setSelectedServiceId(serviceId);
    setViewDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!serviceToDelete) return;

    deleteMutation.mutate(serviceToDelete.id);
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setServiceToDelete(null);
  };

  const handleCreateClick = () => {
    setIsEditMode(false);
    setServiceToEdit(null);
    setFormData({
      name: "",
      description: "",
      estimated_duration_hours: 1,
      service_cost: 100,
      category: "",
      is_active: true,
    });
    setErrors({});
    setTouchedFields({});
    setFormModalOpen(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    const newValue = type === "number" ? Number.parseFloat(value) || 0 : value;
    
    // Mark field as touched
    if (!touchedFields[name]) {
      setTouchedFields(prev => ({ ...prev, [name]: true }));
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));
    
    // Validate the specific field in real-time
    try {
      const fieldSchema = serviceTypeSchema.shape[name as keyof typeof serviceTypeSchema.shape];
      if (fieldSchema) {
        fieldSchema.parse(newValue);
        
        // Additional validation for name field (alphanumeric)
        if (name === 'name' && typeof newValue === 'string') {
          const trimmed = newValue.trim();
          if (trimmed && !/^[a-zA-Z0-9\s-]+$/.test(trimmed)) {
            throw new Error("Service name can only contain letters, numbers, spaces, and hyphens");
          }
          if (trimmed && !/[a-zA-Z]/.test(trimmed)) {
            throw new Error("Service name must contain at least one letter");
          }
        }
        
        // Clear error if validation passes
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        setErrors(prev => ({
          ...prev,
          [name]: error.issues[0]?.message || "Invalid value"
        }));
      } else if (error instanceof Error) {
        setErrors(prev => ({
          ...prev,
          [name]: error.message
        }));
      }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form data
    try {
      serviceTypeSchema.parse(formData);
      setErrors({});
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors: Record<string, string> = {};
        error.issues.forEach((err) => {
          if (err.path[0]) {
            formattedErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(formattedErrors);
        return;
      }
    }

    if (isEditMode && serviceToEdit?.id) {
      updateMutation.mutate({ serviceId: serviceToEdit.id, payload: formData });
      return;
    }

    createMutation.mutate(formData);
  };

  const handleFormModalClose = () => {
    setFormModalOpen(false);
    setFormData({
      name: "",
      description: "",
      estimated_duration_hours: 1,
      service_cost: 100,
      category: "",
      is_active: true,
    });
    setErrors({});
    setTouchedFields({});
    setServiceToEdit(null);
    setIsEditMode(false);
  };

  const columns: ColDef<ServiceManagementData>[] = [
    {
      field: "name",
      headerName: "NAME",
      filter: "agTextColumnFilter",
      cellRenderer: (params: ICellRendererParams<ServiceManagementData>) => (
        <span className="text-gray-600">{capitalizeText(params.data?.name ?? "")}</span>
      ),
    },
    {
      field: "description",
      headerName: "DESCRIPTION",
      minWidth: 220,
      filter: "agTextColumnFilter",
      cellRenderer: (params: ICellRendererParams<ServiceManagementData>) => (
        <span className="text-gray-600">{capitalizeText(params.data?.description ?? "")}</span>
      ),
    },
    {
      field: "estimated_duration_hours",
      headerName: "ESTIMATED DURATION (HOURS)",
      minWidth: 230,
      filter: "agNumberColumnFilter",
      cellRenderer: (params: ICellRendererParams<ServiceManagementData>) => (
        <span className="text-gray-600">{params.data?.estimated_duration_hours}</span>
      ),
    },
    {
      field: "service_cost",
      headerName: "SERVICE COST",
      minWidth: 160,
      filter: "agNumberColumnFilter",
      cellRenderer: (params: ICellRendererParams<ServiceManagementData>) => (
        <span className="text-gray-600">{params.data?.service_cost}</span>
      ),
    },
    {
      field: "category",
      headerName: "CATEGORY",
      minWidth: 180,
      filter: "agTextColumnFilter",
      cellRenderer: (params: ICellRendererParams<ServiceManagementData>) => (
        <span className="text-gray-600">{capitalizeText(params.data?.category ?? "")}</span>
      ),
    },
    {
      colId: "status",
      headerName: "STATUS",
      maxWidth: 120,
      minWidth: 100,
      filter: false,
      floatingFilter: false,
      sortable: false,
      cellClass: "ag-cell-center",
      cellRenderer: (params: ICellRendererParams<ServiceManagementData>) => {
        const item = params.data;
        if (!item) return null;

        return (
          <Switch
            checked={item.is_active}
            onCheckedChange={() => toggleStatus(item.id, item.is_active)}
            disabled={item.is_predefined === true}
            className="data-[state=checked]:bg-[#4f00ff] data-[state=unchecked]:bg-gray-200"
          />
        );
      },
    },
    {
      colId: "actions",
      headerName: "ACTIONS",
      minWidth: 170,
      maxWidth: 190,
      filter: false,
      floatingFilter: false,
      sortable: false,
      cellClass: "",
      cellStyle: { display: "flex", alignItems: "center", justifyContent: "center" },
      cellRenderer: (params: ICellRendererParams<ServiceManagementData>) => {
        const item = params.data;
        if (!item) return null;

        return (
          <div className="flex items-center justify-center gap-2 w-full">
            <button
              onClick={() => handleEditClick(item)}
              className="p-1.5 text-gray-600 hover:text-[#4f00ff] hover:bg-purple-50 rounded transition-colors cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleDeleteClick(item)}
              className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                  title="More options"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleViewClick(item.id)}>
                  View Details
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];

  return (
    
    <DashboardLayout>
    <div className="flex flex-col gap-6 w-full">
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/" className="text-gray-500 font-medium hover:text-gray-900 transition-colors">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold text-gray-900">Service Management</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="!text-[32px] font-bold !text-gray-900 opacity-100 relative">
          Service Management
        </h1>
      </div>

      {/* Filter and Create Button */}
      <div className="flex items-center justify-between gap-4">
        <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>

        <Button 
          className="cursor-pointer py-5 bg-[#4f00ff] hover:bg-[#3c00c3] text-white"
          onClick={handleCreateClick}
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Service Type
        </Button>
      </div>

      {/* Main Table Card */}
      {isError && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Failed to load service types.
          <Button variant="link" className="h-auto px-2 py-0 text-red-700 underline" onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      )}

      <AgGridTable
        columnDefs={columns}
        rowData={isLoading ? [] : serviceManagement}
        loading={isLoading}
        getRowId={(params) => params.data.id}
        serverPagination={{
          currentPage,
          pageSize,
          totalRows: total,
          totalPages,
          onPageChange: setCurrentPage,
          onPageSizeChange: handlePageSizeChange,
        }}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteServiceTypeDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        serviceName={serviceToDelete?.name || ""}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isDeleting={deleteMutation.isPending}
      />

      {/* Create/Edit Service Type Form Modal */}
      <FormModal
        isOpen={formModalOpen}
        onClose={handleFormModalClose}
        title={isEditMode ? 'Edit Service Type' : 'Create Service Type'}
        onSubmit={handleFormSubmit}
        submitText={isEditMode ? 'Update Service Type' : 'Create Service Type'}
      >
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Service Name</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., Oil Change"
              className={touchedFields.name && errors.name ? "border-red-500" : ""}
            />
            {touchedFields.name && errors.name && (
              <p className="text-sm text-red-500">{errors.name}</p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Brief description of the service"
              className={touchedFields.description && errors.description ? "border-red-500" : ""}
            />
            {touchedFields.description && errors.description && (
              <p className="text-sm text-red-500">{errors.description}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="estimated_duration_hours">Duration (hours)</Label>
              <Input
                id="estimated_duration_hours"
                name="estimated_duration_hours"
                type="number"
                step="0.5"
                min="0"
                value={formData.estimated_duration_hours}
                onChange={handleInputChange}
                className={touchedFields.estimated_duration_hours && errors.estimated_duration_hours ? "border-red-500" : ""}
              />
              {touchedFields.estimated_duration_hours && errors.estimated_duration_hours && (
                <p className="text-sm text-red-500">{errors.estimated_duration_hours}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="service_cost">Cost</Label>
              <Input
                id="service_cost"
                name="service_cost"
                type="number"
                min="0"
                value={formData.service_cost}
                onChange={handleInputChange}
                className={touchedFields.service_cost && errors.service_cost ? "border-red-500" : ""}
              />
              {touchedFields.service_cost && errors.service_cost && (
                <p className="text-sm text-red-500">{errors.service_cost}</p>
              )}
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              placeholder="e.g., Maintenance, HVAC Service"
              className={touchedFields.category && errors.category ? "border-red-500" : ""}
            />
            {touchedFields.category && errors.category && (
              <p className="text-sm text-red-500">{errors.category}</p>
            )}
          </div>
        </div>
      </FormModal>

      {/* View Service Type Details Dialog */}
      <ViewServiceTypeDialog
        open={viewDialogOpen}
        onOpenChange={(open) => {
          setViewDialogOpen(open);
          if (!open) {
            setSelectedServiceId(null);
          }
        }}
        serviceData={serviceToView ?? null}
        isLoading={isLoadingDetails}
      />

    </div>
    </DashboardLayout>
  );
}
