'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchTenants, createTenant, updateTenant, deleteTenant } from '@/store/slices/tenantSlice';
import { fetchPGs } from '@/store/slices/pgSlice';
import { fetchBeds } from '@/store/slices/roomSlice';
import { showSuccess, showError } from '@/lib/toast';
import ProtectedRoute from '@/components/ProtectedRoute';
import Header from '@/components/Header';
import Modal from '@/components/Modal';
import EditButton from '@/components/EditButton';

export default function TenantsPage() {
    const dispatch = useDispatch();
    const { tenants, loading, createLoading, updateLoading } = useSelector((state) => state.tenant);
    const { pgs } = useSelector((state) => state.pg);
    const { beds } = useSelector((state) => state.room);

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingTenant, setEditingTenant] = useState(null);

    const createForm = useForm();
    const editForm = useForm();
    const watchPG = createForm.watch('pg_id');

    useEffect(() => {
        dispatch(fetchTenants());
        dispatch(fetchPGs());
    }, [dispatch]);

    // Fetch beds when PG is selected in modal
    useEffect(() => {
        if (watchPG) {
            dispatch(fetchBeds({ pg_id: watchPG, status: 'vacant' }));
        }
    }, [watchPG, dispatch]);

    const onCreateSubmit = async (data) => {
        const result = await dispatch(createTenant(data));
        if (result.type === 'tenant/createTenant/fulfilled') {
            showSuccess('Tenant added successfully!');
            setIsCreateModalOpen(false);
            createForm.reset();
            dispatch(fetchTenants()); // Refresh tenant list
            dispatch(fetchBeds({ pg_id: data.pg_id })); // Refresh beds to update status
            dispatch(fetchPGs()); // Refresh PG stats
        } else if (result.type === 'tenant/createTenant/rejected') {
            const errorMessage = typeof result.payload === 'string' ? result.payload : result.payload?.message || 'Failed to add tenant';
            showError(errorMessage);
        }
    };

    const openEditModal = (tenant) => {
        setEditingTenant(tenant);
        editForm.reset({
            name: tenant.name,
            mobile: tenant.mobile,
            leave_date: tenant.leave_date || '',
        });
        setIsEditModalOpen(true);
    };

    const onEditSubmit = async (data) => {
        const result = await dispatch(updateTenant({ id: editingTenant.id, data }));
        if (result.type === 'tenant/updateTenant/fulfilled') {
            showSuccess('Tenant updated successfully!');
            setIsEditModalOpen(false);
            setEditingTenant(null);
            dispatch(fetchTenants()); // Refresh tenant list
            dispatch(fetchBeds({ pg_id: editingTenant.pg_id })); // Refresh beds to update status
            dispatch(fetchPGs()); // Refresh PG stats
        } else if (result.type === 'tenant/updateTenant/rejected') {
            const errorMessage = typeof result.payload === 'string' ? result.payload : result.payload?.message || 'Failed to update tenant';
            showError(errorMessage);
        }
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to remove this tenant? This will vacate the bed.')) {
            const tenant = tenants.find((t) => t.id === id);
            const result = await dispatch(deleteTenant(id));
            if (result.type === 'tenant/deleteTenant/fulfilled') {
                dispatch(fetchBeds({ pg_id: tenant.pg_id })); // Refresh beds to update status
                dispatch(fetchPGs()); // Refresh PG stats
            }
        }
    };

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
                <Header />

                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Tenant Management</h1>
                            <p className="text-slate-500 dark:text-white/60">Manage tenant records and bed assignments</p>
                        </div>
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold rounded-lg transition-all shadow-lg flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                                />
                            </svg>
                            Add Tenant
                        </button>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden md:block glass-effect rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-slate-600 dark:text-white/80">
                                <thead className="bg-slate-100 dark:bg-white/5 uppercase text-xs font-semibold text-slate-500 dark:text-white/60">
                                    <tr>
                                        <th className="px-6 py-4">Name</th>
                                        <th className="px-6 py-4">Contact</th>
                                        <th className="px-6 py-4">PG</th>
                                        <th className="px-6 py-4">Room/Bed</th>
                                        <th className="px-6 py-4">Join Date</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/10">
                                    {tenants.map((tenant) => (
                                        <tr key={tenant.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{tenant.name}</td>
                                            <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-300">{tenant.mobile}</td>
                                            <td className="px-6 py-4">{tenant.pg_name}</td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 bg-slate-100 dark:bg-white/10 rounded text-xs text-slate-600 dark:text-white border border-slate-200 dark:border-transparent">
                                                    {tenant.room_number} - {tenant.bed_number}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">{new Date(tenant.join_date).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <EditButton onClick={() => openEditModal(tenant)} />
                                                    <button
                                                        onClick={() => handleDelete(tenant.id)}
                                                        className="text-red-400 hover:text-red-300 transition-colors text-sm font-medium"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {tenants.length === 0 && !loading && (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-12 text-center text-white/40">
                                                No tenants found. Add your first tenant!
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden space-y-4">
                        {tenants.map((tenant) => (
                            <div
                                key={tenant.id}
                                className="glass-effect p-4 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{tenant.name}</h3>
                                        <p className="text-slate-500 dark:text-white/60 text-sm">{tenant.mobile}</p>
                                    </div>
                                    <EditButton onClick={() => openEditModal(tenant)} />
                                </div>
                                <div className="space-y-2 mb-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500 dark:text-white/60">PG:</span>
                                        <span className="text-slate-900 dark:text-white">{tenant.pg_name}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500 dark:text-white/60">Room/Bed:</span>
                                        <span className="px-2 py-1 bg-slate-100 dark:bg-white/10 rounded text-xs text-slate-600 dark:text-white border border-slate-200 dark:border-white/10">
                                            {tenant.room_number} - {tenant.bed_number}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500 dark:text-white/60">Join Date:</span>
                                        <span className="text-slate-900 dark:text-white">
                                            {new Date(tenant.join_date).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(tenant.id)}
                                    className="w-full py-2 bg-red-50 hover:bg-red-100 dark:bg-red-500/20 dark:hover:bg-red-500/30 text-red-500 dark:text-red-400 rounded-lg text-sm transition-colors"
                                >
                                    Remove Tenant
                                </button>
                            </div>
                        ))}
                        {tenants.length === 0 && !loading && (
                            <div className="text-center py-12 bg-white/5 rounded-xl border-2 border-dashed border-white/10">
                                <p className="text-white/60">No tenants found. Add your first tenant!</p>
                            </div>
                        )}
                    </div>
                </main>

                {/* Add Tenant Modal */}
                <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Add New Tenant">
                    <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Full Name</label>
                            <input
                                {...createForm.register('name', { required: 'Name is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-green-400 focus:outline-none"
                            />
                            {createForm.formState.errors.name && (
                                <p className="text-red-400 text-sm mt-1">{createForm.formState.errors.name.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Mobile Number</label>
                            <input
                                {...createForm.register('mobile', {
                                    required: 'Mobile is required',
                                    pattern: { value: /^[0-9]{10}$/, message: 'Invalid mobile number' },
                                })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-green-400 focus:outline-none"
                                placeholder="10 digit number"
                            />
                            {createForm.formState.errors.mobile && (
                                <p className="text-red-400 text-sm mt-1">{createForm.formState.errors.mobile.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Select PG</label>
                            <select
                                {...createForm.register('pg_id', { required: 'PG is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-green-400 focus:outline-none"
                            >
                                <option value="" className="text-slate-900">
                                    Select PG
                                </option>
                                {pgs.map((pg) => (
                                    <option key={pg.id} value={pg.id} className="text-slate-900">
                                        {pg.name}
                                    </option>
                                ))}
                            </select>
                            {createForm.formState.errors.pg_id && (
                                <p className="text-red-400 text-sm mt-1">{createForm.formState.errors.pg_id.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">
                                Select Bed (Vacant Only)
                            </label>
                            <select
                                {...createForm.register('bed_id', { required: 'Bed is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-green-400 focus:outline-none"
                                disabled={!watchPG}
                            >
                                <option value="" className="text-slate-900">
                                    Select Bed
                                </option>
                                {beds.map((bed) => (
                                    <option key={bed.id} value={bed.id} className="text-slate-900">
                                        Room {bed.room_number} - Bed {bed.bed_number} (₹{bed.rent})
                                    </option>
                                ))}
                            </select>
                            {createForm.formState.errors.bed_id && (
                                <p className="text-red-400 text-sm mt-1">{createForm.formState.errors.bed_id.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Join Date</label>
                            <input
                                type="date"
                                {...createForm.register('join_date', { required: 'Join Date is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-green-400 focus:outline-none dark-date-picker"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={createLoading}
                            className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg flex items-center justify-center gap-2 mt-4"
                        >
                            {createLoading ? (
                                <>
                                    <svg
                                        className="animate-spin h-5 w-5"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        ></circle>
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        ></path>
                                    </svg>
                                    Adding...
                                </>
                            ) : (
                                'Add Tenant'
                            )}
                        </button>
                    </form>
                </Modal>

                {/* Edit Tenant Modal */}
                <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Tenant">
                    <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Full Name</label>
                            <input
                                {...editForm.register('name', { required: 'Name is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-green-400 focus:outline-none"
                            />
                            {editForm.formState.errors.name && (
                                <p className="text-red-400 text-sm mt-1">{editForm.formState.errors.name.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Mobile Number</label>
                            <input
                                {...editForm.register('mobile', {
                                    required: 'Mobile is required',
                                    pattern: { value: /^[0-9]{10}$/, message: 'Invalid mobile number' },
                                })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-green-400 focus:outline-none"
                            />
                            {editForm.formState.errors.mobile && (
                                <p className="text-red-400 text-sm mt-1">{editForm.formState.errors.mobile.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">
                                Leave Date (Optional)
                            </label>
                            <input
                                type="date"
                                {...editForm.register('leave_date')}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-green-400 focus:outline-none dark-date-picker"
                            />
                            <p className="text-slate-500 dark:text-white/40 text-xs mt-1">Set leave date to mark tenant as inactive</p>
                        </div>

                        <button
                            type="submit"
                            disabled={updateLoading}
                            className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg flex items-center justify-center gap-2"
                        >
                            {updateLoading ? (
                                <>
                                    <svg
                                        className="animate-spin h-5 w-5"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        ></circle>
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        ></path>
                                    </svg>
                                    Updating...
                                </>
                            ) : (
                                'Update Tenant'
                            )}
                        </button>
                    </form>
                </Modal>
            </div>
        </ProtectedRoute>
    );
}
