import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'react-hot-toast';
import { Plus, Car, Loader2, Search, AlertTriangle, MoreVertical, Pencil, Trash2, ChevronDown, Eye, History } from 'lucide-react';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { FormModal } from '@/components/common/FormModal';

interface Vehicle {
    id: string;
    client_id?: string;
    vehicle_type?: string;
    brand: string;
    model: string;
    fuel_type?: string;
    registration_number: string;
    created_at?: string;
    current_status?: string | null;
}

interface VehicleForm {
    brand: string;
    model: string;
    registration_number: string;
    vehicle_type: string;
    fuel_type: string;
}

const VEHICLE_TYPES = [
    { value: '2_wheeler', label: '2 Wheeler' },
    { value: '3_wheeler', label: '3 Wheeler' },
    { value: '4_wheeler', label: '4 Wheeler' },
];

const FUEL_TYPES = [
    { value: 'petrol',   label: 'Petrol' },
    { value: 'diesel',   label: 'Diesel' },
    { value: 'cng',      label: 'CNG' },
    { value: 'electric', label: 'Electric' },
    { value: 'hybrid',   label: 'Hybrid' },
    { value: 'lpg',      label: 'LPG' },
];


interface FormErrors {
    brand?: string;
    model?: string;
    registration_number?: string;
}

const EMPTY_FORM: VehicleForm = {
    brand: '',
    model: '',
    registration_number: '',
    vehicle_type: '',
    fuel_type: '',
};

interface FormFieldsProps {
    form: VehicleForm;
    errors: FormErrors;
    onChange: (field: keyof VehicleForm, value: string) => void;
}

function FormFields({ form, errors, onChange }: FormFieldsProps) {
    return (
        <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Brand <span className="text-red-500">*</span></Label>
                <Input autoFocus={false} placeholder="e.g. Toyota" value={form.brand} onChange={(e) => onChange('brand', e.target.value)}
                    className={`h-10 text-sm border-gray-200 focus-visible:ring-[#4f00ff] ${errors.brand ? 'border-red-400' : ''}`} />
                {errors.brand && <p className="text-xs text-red-500">{errors.brand}</p>}
            </div>
            <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Model <span className="text-red-500">*</span></Label>
                <Input autoFocus={false} placeholder="e.g. Camry" value={form.model} onChange={(e) => onChange('model', e.target.value)}
                    className={`h-10 text-sm border-gray-200 focus-visible:ring-[#4f00ff] ${errors.model ? 'border-red-400' : ''}`} />
                {errors.model && <p className="text-xs text-red-500">{errors.model}</p>}
            </div>
            <div className="col-span-2 space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Registration Number <span className="text-red-500">*</span></Label>
                <Input autoFocus={false} placeholder="e.g. MH12AB1234" value={form.registration_number}
                    onChange={(e) => onChange('registration_number', e.target.value.toUpperCase())}
                    className={`h-10 text-sm border-gray-200 focus-visible:ring-[#4f00ff] font-mono ${errors.registration_number ? 'border-red-400' : ''}`} />
                {errors.registration_number && <p className="text-xs text-red-500">{errors.registration_number}</p>}
            </div>
            <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Vehicle Type</Label>
                <select
                    value={form.vehicle_type}
                    onChange={(e) => onChange('vehicle_type', e.target.value)}
                    className="h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4f00ff] focus:border-transparent"
                >
                    <option value="">Select vehicle type</option>
                    {VEHICLE_TYPES.map((vt) => (
                        <option key={vt.value} value={vt.value}>{vt.label}</option>
                    ))}
                </select>
            </div>
            <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Fuel Type</Label>
                <select
                    value={form.fuel_type}
                    onChange={(e) => onChange('fuel_type', e.target.value)}
                    className="h-10 w-full rounded-md border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4f00ff] focus:border-transparent"
                >
                    <option value="">Select fuel type</option>
                    {FUEL_TYPES.map((ft) => (
                        <option key={ft.value} value={ft.value}>{ft.label}</option>
                    ))}
                </select>
            </div>
        </div>
    );
}

export default function VehiclesPage() {
    const navigate = useNavigate();
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('');
    const [filterFuel, setFilterFuel] = useState('');

    // Add dialog
    const [addOpen, setAddOpen] = useState(false);
    const [addForm, setAddForm] = useState<VehicleForm>(EMPTY_FORM);
    const [addErrors, setAddErrors] = useState<FormErrors>({});
    const [submitting, setSubmitting] = useState(false);

    // Edit dialog
    const [editOpen, setEditOpen] = useState(false);
    const [editVehicle, setEditVehicle] = useState<Vehicle | null>(null);
    const [editForm, setEditForm] = useState<VehicleForm>(EMPTY_FORM);
    const [editErrors, setEditErrors] = useState<FormErrors>({});
    const [editing, setEditing] = useState(false);

    // Delete dialog
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
    const [deleting, setDeleting] = useState(false);

    // View dialog
    const [viewOpen, setViewOpen] = useState(false);
    const [vehicleToView, setVehicleToView] = useState<Vehicle | null>(null);

    const openView = (vehicle: Vehicle) => {
        setVehicleToView(vehicle);
        setViewOpen(true);
    };

    const toggleStatus = async (id: string, currentStatus: string | null | undefined) => {
        const isCurrentlyActive = currentStatus !== 'on_hold';
        const newStatus = isCurrentlyActive ? 'on_hold' : 'pending';
        setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, current_status: newStatus } : v)));
        try {
            await apiClient.put(`/vehicles/${id}/`, { current_status: newStatus });
            toast.success(`Vehicle ${newStatus === 'pending' ? 'activated' : 'deactivated'} successfully`);
        } catch (err) {
            setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, current_status: currentStatus } : v)));
            const e = err as { response?: { data?: { message?: string } } };
            toast.error(e.response?.data?.message || 'Failed to update vehicle status');
        }
    };

    const fetchVehicles = useCallback(async () => {
        try {
            const response = await apiClient.get('/vehicles/');
            const raw = response.data;
            const data = Array.isArray(raw)
                ? raw
                : Array.isArray(raw?.data)
                    ? raw.data
                    : Array.isArray(raw?.data?.vehicles)
                        ? raw.data.vehicles
                        : Array.isArray(raw?.vehicles)
                            ? raw.vehicles
                            : [];
            setVehicles(data);
        } catch (err) {
            console.error('fetchVehicles error:', err);
            toast.error('Failed to load vehicles');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchVehiclesRef = useRef(fetchVehicles);

    useEffect(() => {
        void fetchVehiclesRef.current();
    }, []);

    const validateForm = (form: VehicleForm): FormErrors => {
        const errors: FormErrors = {};
        if (!form.brand.trim()) errors.brand = 'Brand is required';
        if (!form.model.trim()) errors.model = 'Model is required';
        if (!form.registration_number.trim()) errors.registration_number = 'Registration number is required';
        return errors;
    };

    const handleAdd = async () => {
        const errors = validateForm(addForm);
        if (Object.keys(errors).length > 0) { setAddErrors(errors); return; }
        setSubmitting(true);
        try {
            const payload: Record<string, unknown> = {
                brand: addForm.brand.trim(),
                model: addForm.model.trim(),
                registration_number: addForm.registration_number.trim(),
            };
            if (addForm.vehicle_type.trim()) payload.vehicle_type = addForm.vehicle_type.trim();
            if (addForm.fuel_type.trim()) payload.fuel_type = addForm.fuel_type.trim();
            await apiClient.post('/vehicles/', payload);
            toast.success('Vehicle added successfully');
            setAddOpen(false);
            setAddForm(EMPTY_FORM);
            setAddErrors({});
            await fetchVehicles();
        } catch (err) {
            const e = err as { response?: { data?: { message?: string } } };
            toast.error(e.response?.data?.message || 'Failed to add vehicle');
        } finally {
            setSubmitting(false);
        }
    };

    const openEdit = (vehicle: Vehicle) => {
        setEditVehicle(vehicle);
        setEditForm({
            brand: vehicle.brand,
            model: vehicle.model,
            registration_number: vehicle.registration_number,
            vehicle_type: vehicle.vehicle_type ?? '',
            fuel_type: vehicle.fuel_type ?? '',
        });
        setEditErrors({});
        setEditOpen(true);
    };

    const handleEdit = async () => {
        if (!editVehicle) return;
        const errors = validateForm(editForm);
        if (Object.keys(errors).length > 0) { setEditErrors(errors); return; }
        setEditing(true);
        try {
            const payload: Record<string, unknown> = {
                brand: editForm.brand.trim(),
                model: editForm.model.trim(),
                registration_number: editForm.registration_number.trim(),
            };
            if (editForm.vehicle_type.trim()) payload.vehicle_type = editForm.vehicle_type.trim();
            if (editForm.fuel_type.trim()) payload.fuel_type = editForm.fuel_type.trim();
            await apiClient.put(`/vehicles/${editVehicle.id}/`, payload);
            toast.success('Vehicle updated successfully');
            setEditOpen(false);
            setEditVehicle(null);
            await fetchVehicles();
        } catch (err) {
            const e = err as { response?: { data?: { message?: string } } };
            toast.error(e.response?.data?.message || 'Failed to update vehicle');
        } finally {
            setEditing(false);
        }
    };

    const openDelete = (vehicle: Vehicle) => {
        setVehicleToDelete(vehicle);
        setDeleteOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!vehicleToDelete) return;
        setDeleting(true);
        try {
            await apiClient.delete(`/vehicles/${vehicleToDelete.id}`);
            toast.success('Vehicle removed successfully');
            setDeleteOpen(false);
            setVehicleToDelete(null);
            await fetchVehicles();
        } catch (err) {
            const e = err as { response?: { data?: { message?: string } } };
            toast.error(e.response?.data?.message || 'Failed to delete vehicle');
        } finally {
            setDeleting(false);
        }
    };

    const uniqueTypes = Array.from(new Set(vehicles.map((v) => v.vehicle_type).filter(Boolean))) as string[];
    const uniqueFuels = Array.from(new Set(vehicles.map((v) => v.fuel_type).filter(Boolean))) as string[];

    const filtered = vehicles.filter((v) => {
        const q = search.toLowerCase();
        const matchSearch =
            v.brand?.toLowerCase().includes(q) ||
            v.model?.toLowerCase().includes(q) ||
            v.registration_number?.toLowerCase().includes(q);
        const matchType = !filterType || v.vehicle_type === filterType;
        const matchFuel = !filterFuel || v.fuel_type === filterFuel;
        return matchSearch && matchType && matchFuel;
    });

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    return (
        <div className="space-y-6">
            {/* Page Title */}
            <div className="flex flex-col gap-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink className="text-gray-500 font-medium hover:text-gray-900 transition-colors">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold text-gray-900">Vehicle Management</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-[32px]! font-bold text-gray-900! opacity-100 relative">
          Vehicle Management
        </h1>
      </div>
            {/* Toolbar */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center gap-3">
                {/* Vehicle Type Filter */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-2 border border-gray-200 rounded-lg px-4 h-10 text-sm text-gray-700 hover:border-gray-300 bg-white min-w-40 justify-between select-none">
                            <span>{filterType || 'All Vehicle Types'}</span>
                            <ChevronDown className="h-4 w-4 text-gray-400 shrink-0" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-52">
                        <DropdownMenuItem
                            onClick={() => setFilterType('')}
                            className={`cursor-pointer text-sm ${!filterType ? 'font-semibold text-[#4f00ff]' : 'text-gray-700'}`}
                        >
                            All Vehicle Types
                        </DropdownMenuItem>
                        {uniqueTypes.map((t) => (
                            <DropdownMenuItem
                                key={t}
                                onClick={() => setFilterType(t)}
                                className={`cursor-pointer text-sm ${filterType === t ? 'font-semibold text-[#4f00ff]' : 'text-gray-700'}`}
                            >
                                {t}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

                {/* Fuel Type Filter */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-2 border border-gray-200 rounded-lg px-4 h-10 text-sm text-gray-700 hover:border-gray-300 bg-white min-w-35 justify-between select-none">
                            <span>{filterFuel || 'All Fuel Types'}</span>
                            <ChevronDown className="h-4 w-4 text-gray-400 shrink-0" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-48">
                        <DropdownMenuItem
                            onClick={() => setFilterFuel('')}
                            className={`cursor-pointer text-sm ${!filterFuel ? 'font-semibold text-[#4f00ff]' : 'text-gray-700'}`}
                        >
                            All Fuel Types
                        </DropdownMenuItem>
                        {uniqueFuels.map((f) => (
                            <DropdownMenuItem
                                key={f}
                                onClick={() => setFilterFuel(f)}
                                className={`cursor-pointer text-sm ${filterFuel === f ? 'font-semibold text-[#4f00ff]' : 'text-gray-700'}`}
                            >
                                {f}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

                {/* Search */}
                <div className="relative flex-1 min-w-50">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="Search by vehicle number..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 h-10 border-gray-200 text-sm focus-visible:ring-[#4f00ff] w-full bg-white"
                    />
                </div>

                <Button
                    onClick={() => { setAddOpen(true); setAddForm(EMPTY_FORM); setAddErrors({}); }}
                    className="ml-auto bg-[#4f00ff] hover:bg-[#4300d8] text-white h-10 px-5 text-sm font-medium rounded-lg flex items-center gap-2 shrink-0"
                >
                    <Plus className="h-4 w-4" />
                    Add Vehicle
                </Button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="h-6 w-6 animate-spin text-[#4f00ff]" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <Car className="h-10 w-10 text-gray-300 mb-3" />
                        <p className="text-sm font-medium text-gray-600">
                            {search || filterType || filterFuel ? 'No vehicles match your filters' : 'No vehicles added yet'}
                        </p>
                        {!search && !filterType && !filterFuel && (
                            <p className="text-xs text-gray-400 mt-1">Click "Add Vehicle" to register your first vehicle</p>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/50">
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Vehicle No.</th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Brand</th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Model</th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Fuel Type</th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date Added</th>
                                    <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="text-right px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.map((vehicle) => (
                                    <tr key={vehicle.id} className="hover:bg-gray-50/60 transition-colors">
                                        <td className="px-6 py-4 font-mono font-semibold text-gray-900 text-xs tracking-wider whitespace-nowrap">
                                            {vehicle.registration_number || '—'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 text-sm">{vehicle.vehicle_type || '—'}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900 text-sm">{vehicle.brand || '—'}</td>
                                        <td className="px-6 py-4 text-gray-600 text-sm">{vehicle.model || '—'}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{vehicle.fuel_type || '—'}</td>
                                        <td className="px-6 py-4 text-gray-500 text-sm whitespace-nowrap">{formatDate(vehicle.created_at)}</td>
                                        <td className="px-6 py-4">
                                            <Switch
                                                checked={vehicle.current_status !== 'on_hold'}
                                                onCheckedChange={() => toggleStatus(vehicle.id, vehicle.current_status)}
                                                className="data-[state=checked]:bg-[#4f00ff] data-[state=unchecked]:bg-gray-200"
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => openEdit(vehicle)}
                                                    className="p-1.5 text-gray-400 hover:text-[#4f00ff] hover:bg-purple-50 rounded transition-colors"
                                                    title="Edit"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => openDelete(vehicle)}
                                                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button className="p-1.5 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-44">
                                                        <DropdownMenuItem
                                                            onClick={() => openView(vehicle)}
                                                            className="flex items-center gap-2 cursor-pointer text-gray-700 text-sm"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                            View
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => navigate(`/client/service-history/${vehicle.id}`)}
                                                            className="flex items-center gap-2 cursor-pointer text-gray-700 text-sm"
                                                        >
                                                            <History className="h-4 w-4" />
                                                            Service History
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add Vehicle Dialog */}
            <FormModal
                isOpen={addOpen}
                onClose={() => { setAddOpen(false); setAddForm(EMPTY_FORM); setAddErrors({}); }}
                title="Add Vehicle"
                onSubmit={handleAdd}
                submitText={submitting ? 'Adding...' : 'Add Vehicle'}
            >
                <FormFields form={addForm} errors={addErrors} onChange={(field, value) => {
                    setAddForm((prev) => ({ ...prev, [field]: value }));
                    setAddErrors((prev) => ({ ...prev, [field]: undefined }));
                }} />
            </FormModal>

            {/* Edit Vehicle Dialog */}
            <FormModal
                isOpen={editOpen}
                onClose={() => { setEditOpen(false); setEditVehicle(null); setEditErrors({}); }}
                title="Edit Vehicle"
                onSubmit={handleEdit}
                submitText={editing ? 'Saving...' : 'Save Changes'}
            >
                <FormFields form={editForm} errors={editErrors} onChange={(field, value) => {
                    setEditForm((prev) => ({ ...prev, [field]: value }));
                    setEditErrors((prev) => ({ ...prev, [field]: undefined }));
                }} />
            </FormModal>

            {/* Delete Confirm Dialog */}
            <Dialog open={deleteOpen} onOpenChange={(open) => { setDeleteOpen(open); if (!open) setVehicleToDelete(null); }}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                                <AlertTriangle className="h-5 w-5 text-red-500" />
                            </div>
                            <DialogTitle className="text-base font-semibold text-gray-900">Remove Vehicle</DialogTitle>
                        </div>
                    </DialogHeader>
                    <p className="text-sm text-gray-500 pt-1">
                        Are you sure you want to remove{' '}
                        <span className="font-semibold text-gray-800">{vehicleToDelete?.brand} {vehicleToDelete?.model}</span>{' '}
                        ({vehicleToDelete?.registration_number})? This action cannot be undone.
                    </p>
                    <DialogFooter className="gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)} className="h-10 px-5 text-sm border-gray-200 text-gray-600" disabled={deleting}>Cancel</Button>
                        <Button type="button" onClick={handleDeleteConfirm} disabled={deleting} className="h-10 px-5 text-sm bg-red-500 hover:bg-red-600 text-white">
                            {deleting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Removing...</> : 'Remove'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Vehicle Dialog */}
            <FormModal
                isOpen={viewOpen}
                onClose={() => { setViewOpen(false); setVehicleToView(null); }}
                title="Vehicle Details"
                onSubmit={() => { setViewOpen(false); if (vehicleToView) openEdit(vehicleToView); }}
                submitText="Edit"
            >
                {vehicleToView && (
                    <div className="grid grid-cols-2 gap-x-8 gap-y-4 bg-gray-50 rounded-xl px-5 py-4 -mt-2">
                        {[
                            { label: 'Registration No.', value: vehicleToView.registration_number, mono: true },
                            { label: 'Vehicle Type',     value: vehicleToView.vehicle_type ?? '—' },
                            { label: 'Brand',            value: vehicleToView.brand },
                            { label: 'Model',            value: vehicleToView.model },
                            { label: 'Fuel Type',        value: vehicleToView.fuel_type ?? '—' },
                            { label: 'Date Added',       value: formatDate(vehicleToView.created_at) },
                            { label: 'Status', value: vehicleToView.current_status !== 'on_hold' ? 'Active' : 'Inactive', badge: true, active: vehicleToView.current_status !== 'on_hold' },
                        ].map(({ label, value, mono, badge, active }) => (
                            <div key={label}>
                                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
                                {badge ? (
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                        active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                                    }`}>{value}</span>
                                ) : (
                                    <p className={`text-sm text-gray-800 ${mono ? 'font-mono font-semibold' : 'font-medium'}`}>{value}</p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </FormModal>
        </div>
    );
}