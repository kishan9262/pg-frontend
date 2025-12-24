'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { fetchPGs, createPG, updatePG, deletePG } from '@/store/slices/pgSlice';
import { showSuccess, showError } from '@/lib/toast';
import ProtectedRoute from '@/components/ProtectedRoute';
import Header from '@/components/Header';
import Modal from '@/components/Modal';
import EditButton from '@/components/EditButton';

export default function PGsPage() {
    const router = useRouter();
    const dispatch = useDispatch();
    const { pgs, loading, createLoading, updateLoading } = useSelector((state) => state.pg);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingPG, setEditingPG] = useState(null);

    const createForm = useForm();
    const editForm = useForm();

    useEffect(() => {
        dispatch(fetchPGs());
    }, [dispatch]);

    const onCreateSubmit = async (data) => {
        const result = await dispatch(createPG(data));
        if (result.type === 'pg/createPG/fulfilled') {
            showSuccess('PG created successfully!');
            setIsCreateModalOpen(false);
            createForm.reset();
        } else if (result.type === 'pg/createPG/rejected') {
            // Check if error is a string or an object with message
            const errorMessage = typeof result.payload === 'string' ? result.payload : result.payload?.message || 'Failed to create PG';
            showError(errorMessage);
        }
    };

    const openEditModal = (pg) => {
        setEditingPG(pg);
        editForm.reset({
            name: pg.name,
            location: pg.location,
        });
        setIsEditModalOpen(true);
    };

    const onEditSubmit = async (data) => {
        const result = await dispatch(updatePG({ id: editingPG.id, data }));
        if (result.type === 'pg/updatePG/fulfilled') {
            showSuccess('PG updated successfully!');
            setIsEditModalOpen(false);
            setEditingPG(null);
            dispatch(fetchPGs()); // Refresh list
        } else if (result.type === 'pg/updatePG/rejected') {
            const errorMessage = typeof result.payload === 'string' ? result.payload : result.payload?.message || 'Failed to update PG';
            showError(errorMessage);
        }
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure? This will delete all rooms, beds, and tenants associated with this PG.')) {
            await dispatch(deletePG(id));
        }
    };

    const viewDetails = (id) => {
        router.push(`/pgs/${id}`);
    };

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
                <Header />

                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">PG Management</h1>
                            <p className="text-slate-500 dark:text-white/60">Add and manage your PG properties</p>
                        </div>
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add New PG
                        </button>
                    </div>

                    {/* Loader */}
                    {loading && pgs.length === 0 && (
                        <div className="flex justify-center py-12">
                            <div className="w-12 h-12 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    )}

                    {/* PG List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {pgs.map((pg) => (
                            <div
                                key={pg.id}
                                className="glass-effect rounded-xl p-6 border border-white/10 group hover:border-purple-500/50 transition-colors"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-500/20 rounded-lg flex items-center justify-center">
                                        <svg
                                            className="w-6 h-6 text-purple-600 dark:text-purple-400"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                                            />
                                        </svg>
                                    </div>
                                    <div className="flex gap-1">
                                        <EditButton onClick={() => openEditModal(pg)} />
                                        <button
                                            onClick={() => handleDelete(pg.id)}
                                            className="p-2 text-slate-400 dark:text-white/40 hover:text-red-500 dark:hover:text-red-400 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"
                                            title="Delete"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                />
                                            </svg>
                                        </button>
                                    </div>
                                </div>

                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{pg.name}</h3>
                                <div className="flex items-center gap-2 text-slate-500 dark:text-white/60 mb-4">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                        />
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                        />
                                    </svg>
                                    <span className="text-sm line-clamp-1">{pg.location}</span>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-200 dark:border-white/10">
                                    <div className="text-center p-3 bg-slate-50 dark:bg-white/5 rounded-lg">
                                        <p className="text-slate-500 dark:text-white/60 text-xs uppercase tracking-wider">Rooms</p>
                                        <p className="text-xl font-bold text-slate-900 dark:text-white">{pg.total_rooms || 0}</p>
                                    </div>
                                    <div className="text-center p-3 bg-slate-50 dark:bg-white/5 rounded-lg">
                                        <p className="text-slate-500 dark:text-white/60 text-xs uppercase tracking-wider">Beds</p>
                                        <p className="text-xl font-bold text-slate-900 dark:text-white">{pg.total_beds || 0}</p>
                                    </div>
                                </div>

                                {/* View Details Button */}
                                <button
                                    onClick={() => viewDetails(pg.id)}
                                    className="w-full mt-4 py-2 bg-purple-100 hover:bg-purple-200 dark:bg-purple-500/20 dark:hover:bg-purple-500/30 text-purple-600 hover:text-purple-700 dark:text-purple-300 dark:hover:text-purple-200 rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                        />
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                        />
                                    </svg>
                                    View Details
                                </button>
                            </div>
                        ))}

                        {/* Empty State */}
                        {!loading && pgs.length === 0 && (
                            <div className="col-span-full text-center py-12 bg-white/50 dark:bg-white/5 rounded-xl border-2 border-dashed border-slate-300 dark:border-white/10">
                                <p className="text-slate-500 dark:text-white/60 text-lg">No properties found. Add your first PG!</p>
                            </div>
                        )}
                    </div>
                </main>

                {/* Create PG Modal */}
                <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Add New PG">
                    <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">PG Name</label>
                            <input
                                {...createForm.register('name', { required: 'PG Name is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400 focus:outline-none"
                                placeholder="e.g. Sunrise Residency"
                            />
                            {createForm.formState.errors.name && (
                                <p className="text-red-400 text-sm mt-1">{createForm.formState.errors.name.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Location</label>
                            <textarea
                                {...createForm.register('location', { required: 'Location is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400 focus:outline-none h-24 resize-none"
                                placeholder="Enter full address"
                            />
                            {createForm.formState.errors.location && (
                                <p className="text-red-400 text-sm mt-1">{createForm.formState.errors.location.message}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={createLoading}
                            className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg flex items-center justify-center gap-2"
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
                                    Creating...
                                </>
                            ) : (
                                'Create PG'
                            )}
                        </button>
                    </form>
                </Modal>

                {/* Edit PG Modal */}
                <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit PG">
                    <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">PG Name</label>
                            <input
                                {...editForm.register('name', { required: 'PG Name is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400 focus:outline-none"
                                placeholder="e.g. Sunrise Residency"
                            />
                            {editForm.formState.errors.name && (
                                <p className="text-red-400 text-sm mt-1">{editForm.formState.errors.name.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Location</label>
                            <textarea
                                {...editForm.register('location', { required: 'Location is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400 focus:outline-none h-24 resize-none"
                                placeholder="Enter full address"
                            />
                            {editForm.formState.errors.location && (
                                <p className="text-red-400 text-sm mt-1">{editForm.formState.errors.location.message}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={updateLoading}
                            className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg flex items-center justify-center gap-2"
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
                                'Update PG'
                            )}
                        </button>
                    </form>
                </Modal>
            </div>
        </ProtectedRoute>
    );
}
