import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ReusableDataTable } from "@/components/table/ReusableDataTable";
import type { ColumnDef } from "@/components/table/ReusableDataTable";
import { Switch } from "@/components/ui/switch";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FormModal } from "@/components/common/FormModal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useDelete } from "@/hooks/useDelete";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, Trash2, MoreVertical, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "@/api/apiClient";

interface ClientData {
  id: string;
  name: string;
  phone: string;
  vehicles: number;
  activeJobs: number;
  totalSpent: string;
  isActive: boolean;
  originalData?: ClientOriginalData;
}

interface ClientOriginalData {
  owner_name?: string;
  description?: string;
  email?: string;
  business_hours?: string;
  gstin?: string;
  pan_number?: string;
  address_line_1?: string;
  address_line_2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  service_radius_km?: string | number;
  latitude?: string | number;
  longitude?: string | number;
  [key: string]: unknown;
}

const mockClients: ClientData[] = [
  // Keeping mock data fallback in case API data format doesn't match initially
  { id: 'C001', name: 'John Smith', phone: '+91 98765 43210', vehicles: 3, activeJobs: 1, totalSpent: '₹45,000', isActive: true },
];

export default function Clients() {
  const navigate = useNavigate();
  const [clients, setClients] = useState<ClientData[]>([]);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<ClientData | null>(null);

  const { deleteId, isDeleting, handleDeleteClick, handleConfirmDelete, handleCancelDelete } = useDelete({
    endpoint: '/clients',
    successMessage: 'Client deleted successfully',
    errorMessage: 'Failed to delete client',
    onSuccess: (id) => {
      setClients((prev) => prev.filter((client) => client.id !== id));
    }
  });

  const handleEditClick = (client: ClientData) => {
    setClientToEdit(client);
    setIsClientModalOpen(true);
  };

  const handleClientModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData.entries()) as Record<string, unknown>;
    
    try {
      if (clientToEdit) {
        await apiClient.put(`/clients/${clientToEdit.id}`, data);
      } else {
        await apiClient.post(`/clients`, data);
      }
      setIsClientModalOpen(false);
      setClientToEdit(null);
      fetchClients();
    } catch (error) {
      console.error(`Failed to ${clientToEdit ? 'update' : 'add'} client:`, error);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await apiClient.get('/clients');
      const clientsData = response.data?.data?.clients || [];
      console.log("clients12Data", clientsData)

      if (Array.isArray(clientsData)) {
        const mappedData = clientsData.map((item: unknown) => {
          const i = item as Record<string, unknown>;
          return {
          id: (i.id as string) || 'N/A',
          name: (i.name as string) || 'Unknown',
          phone: (i.contact_number as string) || 'N/A',
          vehicles: (i.no_of_vehicles as number) || 0,
          activeJobs: (i.active_jobs as number) || 0,
          totalSpent: i.total_spent ? `₹${i.total_spent}` : '₹0',
          isActive: (i.is_active as boolean) ?? true,
          originalData: i,
          };
        });
        setClients(mappedData.length > 0 ? mappedData : mockClients);
      } else {
        setClients(mockClients);
      }
    } catch (error) {
      console.error("Failed to fetch clients:", error);
      setClients(mockClients);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const toggleStatus = (id: string) => {
    setClients(clients.map(client =>
      client.id === id ? { ...client, isActive: !client.isActive } : client
    ));
  };

  const columns: ColumnDef<ClientData>[] = [
    { key: 'name', header: 'NAME', cell: (item) => <span className="text-gray-600">{item.name}</span> },
    { key: 'phone', header: 'PHONE', cell: (item) => <span className="text-gray-600">{item.phone}</span> },
    { key: 'vehicles', header: 'NO. OF VEHICLES', cell: (item) => <span className="text-gray-600">{item.vehicles}</span> },
    { key: 'activeJobs', header: 'ACTIVE JOBS', cell: (item) => <span className="text-gray-600">{item.activeJobs}</span> },
    { key: 'totalSpent', header: 'TOTAL SPENT', cell: (item) => <span className="text-gray-600">{item.totalSpent}</span> },
    {
      key: 'status',
      header: 'STATUS',
      width: 'w-[100px]',
      cell: (item) => (
        <Switch
          checked={item.isActive}
          onCheckedChange={() => toggleStatus(item.id)}
          className="data-[state=checked]:bg-[#4f00ff] data-[state=unchecked]:bg-gray-200"
        />
      )
    },
    {
      key: 'actions',
      header: 'ACTIONS',
      align: 'right',
      width: 'w-[160px]',
      cell: (item) => (
        <div className="flex items-center justify-end gap-3">
          <button 
            className="text-gray-400 hover:text-[#4f00ff] transition-colors" 
            title="Edit"
            onClick={() => handleEditClick(item)}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button 
            className="text-gray-400 hover:text-red-500 transition-colors" 
            title="Delete"
            onClick={() => handleDeleteClick(item.id)}
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="text-gray-400 hover:text-gray-600 transition-colors" title="More Options">
                <MoreVertical className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem className="cursor-pointer">Profile</DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => navigate(`/admin/vehicles?clientId=${item.id}`)}
              >
                Vehicles
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">Job History</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
                  <BreadcrumbPage className="font-semibold text-gray-900">Client Management</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            {/* <h1 className="text-[22px] font-bold text-black tracking-tight mt-1">Client Management</h1> */}
            <h1 className="text-[32px]! font-bold text-gray-900! opacity-100 z-50 relative">
              Client Management
            </h1>
          </div>
          <button
            onClick={() => {
              setClientToEdit(null);
              setIsClientModalOpen(true);
            }}
            className="bg-[#4f00ff] hover:bg-[#3c00c3] text-white px-4 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors shadow-sm h-10"
          >
            <Plus className="w-4 h-4" />
            Add Client
          </button>
        </div>

        {/* Main Table Card */}
        <ReusableDataTable
          columns={columns}
          data={clients}
          keyExtractor={(item) => item.id}
        />
      </div>

      <FormModal
        isOpen={isClientModalOpen}
        onClose={() => {
          setIsClientModalOpen(false);
          setClientToEdit(null);
        }}
        title={clientToEdit ? "Edit Client" : "Add New Client"}
        submitText={clientToEdit ? "Save Changes" : "Save Client"}
        onSubmit={handleClientModalSubmit}
      >
        <div key={clientToEdit ? clientToEdit.id : 'new'} className="space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-100">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">Business Name</Label>
                <Input name="name" defaultValue={clientToEdit?.name || ""} placeholder="Enter business name" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">Owner Name</Label>
                <Input name="owner_name" defaultValue={clientToEdit?.originalData?.owner_name || ""} placeholder="Enter owner name" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-[13px] font-medium text-gray-700">Description</Label>
                <Input name="description" defaultValue={clientToEdit?.originalData?.description || ""} placeholder="Enter description" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">Contact Number</Label>
                <Input name="contact_number" defaultValue={clientToEdit?.phone || ""} placeholder="Enter phone number" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">Email</Label>
                <Input name="email" type="email" defaultValue={clientToEdit?.originalData?.email || ""} placeholder="Enter email address" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
            </div>
          </div>

          {/* Business Details */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-100">Business Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">Business Hours</Label>
                <Input name="business_hours" defaultValue={clientToEdit?.originalData?.business_hours || ""} placeholder="e.g. 09:00 AM - 07:00 PM" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">GSTIN</Label>
                <Input name="gstin" defaultValue={clientToEdit?.originalData?.gstin || ""} placeholder="Enter GSTIN" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-[13px] font-medium text-gray-700">PAN Number</Label>
                <Input name="pan_number" defaultValue={clientToEdit?.originalData?.pan_number || ""} placeholder="Enter PAN number" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
            </div>
          </div>

          {/* Address */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-100">Address</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-[13px] font-medium text-gray-700">Address Line 1</Label>
                <Input name="address_line_1" defaultValue={clientToEdit?.originalData?.address_line_1 || ""} placeholder="Enter street address" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-[13px] font-medium text-gray-700">Address Line 2</Label>
                <Input name="address_line_2" defaultValue={clientToEdit?.originalData?.address_line_2 || ""} placeholder="Apartment, suite, etc. (optional)" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">City</Label>
                <Input name="city" defaultValue={clientToEdit?.originalData?.city || ""} placeholder="Enter city" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">State</Label>
                <Input name="state" defaultValue={clientToEdit?.originalData?.state || ""} placeholder="Enter state" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">Pincode</Label>
                <Input name="pincode" defaultValue={clientToEdit?.originalData?.pincode || ""} placeholder="Enter pincode" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">Service Radius (km)</Label>
                <Input name="service_radius_km" type="number" defaultValue={clientToEdit?.originalData?.service_radius_km || ""} placeholder="e.g. 50" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">Latitude</Label>
                <Input name="latitude" type="number" step="any" defaultValue={clientToEdit?.originalData?.latitude || ""} placeholder="e.g. 28.7041" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px] font-medium text-gray-700">Longitude</Label>
                <Input name="longitude" type="number" step="any" defaultValue={clientToEdit?.originalData?.longitude || ""} placeholder="e.g. 77.1025" className="h-10 rounded-lg border-gray-200 bg-white" />
              </div>
            </div>
          </div>
        </div>
      </FormModal>

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && handleCancelDelete()}
        title="Delete Client"
        description="Are you sure you want to delete this client? This action cannot be undone."
        confirmText="Delete"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </DashboardLayout>
  );
}
