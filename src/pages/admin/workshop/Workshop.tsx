import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FormModal } from "@/components/common/FormModal";
import { ReusableDataTable } from "@/components/table/ReusableDataTable";
import type { ColumnDef } from "@/components/table/ReusableDataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
// import { FormModal } from "@/components/common/FormModal";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
import { Pencil, Trash2, MoreVertical } from "lucide-react";
import { useState, useEffect } from "react";
import { apiClient } from "@/api/apiClient";
interface WorkshopData {
  id: string;
  name: string;
  phone: string;
  ownerName: string;
  activeJobs: number;
  totalEarning: string;
  isActive: boolean;
}

const mockWorkshops: WorkshopData[] = [
  // Keeping mock data fallback in case API data format doesn't match initially
  { id: 'C001', name: 'Saksham', phone: '+91 98765 43210', ownerName: 'Saksham', activeJobs: 1, totalEarning: '₹45,000', isActive: true },
];

export default function Workshops() {
  const [workshops, setWorkshops] = useState<WorkshopData[]>([]);
  const [selectedWorkshop, setSelectedWorkshop] = useState<WorkshopData | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [workshopToEdit, setWorkshopToEdit] = useState<WorkshopData | null>(null);
  const [workshopToDelete, setWorkshopToDelete] = useState<WorkshopData | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: "",
    phone: "",
    ownerName: "",
    isActive: true,
  });

  const fetchWorkshops = async () => {
    try {
      const response = await apiClient.get('/workshops');
      const data = response.data?.data?.workshops || [];

      if (Array.isArray(data)) {
        const mappedData = data.map((item: unknown) => {
          const i = item as Record<string, unknown>;
          return {
          id: (i.id as string) || (i.workshop_id as string) || 'N/A',
          name: (i.name as string) || `${(i.first_name as string) || ''} ${(i.last_name as string) || ''}`.trim() || 'Unknown',
          phone: (i.phone as string) || (i.phone_number as string) || 'N/A',
          ownerName: (i.owner_name as string) || `${(i.owner_first_name as string) || ''} ${(i.owner_last_name as string) || ''}`.trim() || 'Unknown',
          activeJobs: (i.active_jobs as number) ?? 0,
          totalEarning: i.total_earning ? `₹${i.total_earning}` : '₹0',
          isActive: i.is_active !== undefined ? (i.is_active as boolean) : ((i.status as string) ? (i.status as string) === 'active' : true),
          ...i
          };
        });
        setWorkshops(mappedData.length > 0 ? mappedData : mockWorkshops);
      } else {
        setWorkshops(mockWorkshops);
      }
    } catch (error) {
      console.error("Failed to fetch workshops:", error);
      setWorkshops(mockWorkshops);
    }
  };

  useEffect(() => {
    fetchWorkshops();
  }, []);

  const toggleStatus = (id: string) => {
    setWorkshops(workshops.map(workshop =>
      workshop.id === id ? { ...workshop, isActive: !workshop.isActive } : workshop
    ));
  };

  const openEditModal = (workshop: WorkshopData) => {
    setWorkshopToEdit(workshop);
    setEditFormData({
      name: workshop.name,
      phone: workshop.phone,
      ownerName: workshop.ownerName,
      isActive: workshop.isActive,
    });
    setIsEditOpen(true);
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditSubmit = async () => {
    if (!workshopToEdit) return;

    setIsSavingEdit(true);
    try {
      await apiClient.put(`/workshops/${workshopToEdit.id}`, {
        name: editFormData.name,
        phone: editFormData.phone,
        owner_name: editFormData.ownerName,
        is_active: editFormData.isActive,
      });

      setIsEditOpen(false);
      setWorkshopToEdit(null);
      await fetchWorkshops();
    } catch (error) {
      console.error("Failed to update workshop:", error);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const openDeleteModal = (workshop: WorkshopData) => {
    setWorkshopToDelete(workshop);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!workshopToDelete) return;

    setIsDeleting(true);
    try {
      await apiClient.delete(`/workshops/${workshopToDelete.id}`);
      setIsDeleteOpen(false);
      setWorkshopToDelete(null);

      if (selectedWorkshop?.id === workshopToDelete.id) {
        setSelectedWorkshop(null);
      }

      await fetchWorkshops();
    } catch (error) {
      console.error("Failed to delete workshop:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const detailFields = selectedWorkshop
    ? [
      { label: "Workshop Name", value: selectedWorkshop.name },
      { label: "Phone", value: selectedWorkshop.phone },
      { label: "Owner Name", value: selectedWorkshop.ownerName },
      { label: "Active Jobs", value: selectedWorkshop.activeJobs },
      { label: "Total Earnings", value: selectedWorkshop.totalEarning },
      { label: "Status", value: selectedWorkshop.isActive ? "Active" : "Inactive" },
      { label: "Email", value: (selectedWorkshop as WorkshopData & { email?: string }).email ?? "N/A" },
      { label: "Address", value: (selectedWorkshop as WorkshopData & { address?: string }).address ?? "N/A" },
    ]
    : [];

  const columns: ColumnDef<WorkshopData>[] = [
    { key: 'name', header: 'NAME', cell: (item) => <span className="text-gray-600">{item.name}</span> },
    { key: 'phone', header: 'PHONE', cell: (item) => <span className="text-gray-600">{item.phone}</span> },
    { key: 'ownerName', header: 'OWNER NAME', cell: (item) => <span className="text-gray-600">{item.ownerName}</span> },
    { key: 'activeJobs', header: 'ACTIVE JOBS', cell: (item) => <span className="text-gray-600">{item.activeJobs}</span> },
    { key: 'totalEarning', header: 'TOTAL EARNING', cell: (item) => <span className="text-gray-600">{item.totalEarning}</span> },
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
      width: 'w-[140px]',
      cell: (item) => (
        <div className="flex items-center justify-end gap-3">
          <button
            className="text-gray-400 hover:text-[#4f00ff] transition-colors"
            title="Edit"
            onClick={() => openEditModal(item)}
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            className="text-gray-400 hover:text-red-500 transition-colors"
            title="Delete"
            onClick={() => openDeleteModal(item)}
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
              <DropdownMenuItem className="cursor-pointer" onSelect={() => setSelectedWorkshop(item)}>
                View Details
              </DropdownMenuItem>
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
        <div className="flex flex-col gap-2">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/" className="text-gray-500 font-medium hover:text-gray-900 transition-colors">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-semibold text-gray-900">Workshop Management</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          {/* <h1 className="text-[22px] font-bold text-black tracking-tight mt-1">Workshop Management</h1> */}
          <h1 className="!text-[32px] font-bold !text-gray-900 opacity-100 z-50 relative">
            Workshop Management
          </h1>
        </div>

        {/* Main Table Card */}
        <ReusableDataTable
          columns={columns}
          data={workshops}
          keyExtractor={(item) => item.id}
        />

        <FormModal
          isOpen={selectedWorkshop !== null}
          onClose={() => setSelectedWorkshop(null)}
          title={selectedWorkshop ? `${selectedWorkshop.name} Details` : "Workshop Details"}
          contentClassName="sm:max-w-[640px]"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {detailFields.map((field) => (
              <div key={field.label} className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{field.label}</p>
                <p className="mt-1 text-sm font-medium text-gray-900">{field.value}</p>
              </div>
            ))}
          </div>
        </FormModal>

        <FormModal
          isOpen={isEditOpen}
          onClose={() => {
            setIsEditOpen(false);
            setWorkshopToEdit(null);
          }}
          title="Edit Workshop"
          contentClassName="sm:max-w-[540px]"
        >
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Workshop Name</Label>
              <Input
                id="edit-name"
                name="name"
                value={editFormData.name}
                onChange={handleEditInputChange}
                placeholder="Enter workshop name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-phone">Phone</Label>
              <Input
                id="edit-phone"
                name="phone"
                value={editFormData.phone}
                onChange={handleEditInputChange}
                placeholder="Enter phone number"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-ownerName">Owner Name</Label>
              <Input
                id="edit-ownerName"
                name="ownerName"
                value={editFormData.ownerName}
                onChange={handleEditInputChange}
                placeholder="Enter owner name"
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2">
              <Label htmlFor="edit-isActive">Active Status</Label>
              <Switch
                id="edit-isActive"
                checked={editFormData.isActive}
                onCheckedChange={(checked) => setEditFormData((prev) => ({ ...prev, isActive: checked }))}
                className="data-[state=checked]:bg-[#4f00ff] data-[state=unchecked]:bg-gray-200"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditOpen(false);
                  setWorkshopToEdit(null);
                }}
                disabled={isSavingEdit}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-[#4f00ff] hover:bg-[#3c00c3] text-white"
                onClick={handleEditSubmit}
                disabled={isSavingEdit}
              >
                {isSavingEdit ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </FormModal>

        <FormModal
          isOpen={isDeleteOpen}
          onClose={() => {
            setIsDeleteOpen(false);
            setWorkshopToDelete(null);
          }}
          title="Delete Workshop"
          contentClassName="sm:max-w-[480px]"
          bodyClassName="pt-2"
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-600">This will permanently remove the workshop and its associated records from this list.</p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDeleteOpen(false);
                  setWorkshopToDelete(null);
                }}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete Workshop"}
              </Button>
            </div>
          </div>
        </FormModal>
      </div>
    </DashboardLayout>
  );
}
