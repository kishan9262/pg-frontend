'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchPGs } from '@/store/slices/pgSlice';
import { fetchRooms, createRoom, updateRoom, deleteRoom, fetchBeds, createBed, updateBed, deleteBed } from '@/store/slices/roomSlice';
import { showSuccess, showError } from '@/lib/toast';
import ProtectedRoute from '@/components/ProtectedRoute';
import Header from '@/components/Header';
import Modal from '@/components/Modal';
import EditButton from '@/components/EditButton';

export default function RoomsPage() {
    const dispatch = useDispatch();
    const { pgs } = useSelector((state) => state.pg);
    const { rooms, beds, loading, roomCreateLoading, roomUpdateLoading, bedCreateLoading, bedUpdateLoading } = useSelector(
        (state) => state.room
    );

    const [selectedPG, setSelectedPG] = useState('');
    const [activeTab, setActiveTab] = useState('rooms'); // 'rooms' or 'beds'
    const [isRoomCreateModalOpen, setIsRoomCreateModalOpen] = useState(false);
    const [isRoomEditModalOpen, setIsRoomEditModalOpen] = useState(false);
    const [isBedCreateModalOpen, setIsBedCreateModalOpen] = useState(false);
    const [isBedEditModalOpen, setIsBedEditModalOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);
    const [editingBed, setEditingBed] = useState(null);

    const roomCreateForm = useForm();
    const roomEditForm = useForm();
    const bedCreateForm = useForm();
    const bedEditForm = useForm();

    // Initial load
    useEffect(() => {
        dispatch(fetchPGs());
    }, [dispatch]);

    // Set default PG selection
    useEffect(() => {
        if (pgs.length > 0 && !selectedPG) {
            setSelectedPG(pgs[0].id);
        }
    }, [pgs, selectedPG]);

    // Fetch data when PG changes
    useEffect(() => {
        if (selectedPG) {
            dispatch(fetchRooms(selectedPG));
            dispatch(fetchBeds({ pg_id: selectedPG }));
        }
    }, [selectedPG, dispatch]);

    const handleCreateRoom = async (data) => {
        const result = await dispatch(createRoom({ ...data, pg_id: selectedPG }));
        if (result.type === 'room/createRoom/fulfilled') {
            showSuccess('Room created successfully!');
            setIsRoomCreateModalOpen(false);
            roomCreateForm.reset();
        } else if (result.type === 'room/createRoom/rejected') {
            const errorMessage = typeof result.payload === 'string' ? result.payload : result.payload?.message || 'Failed to create room';
            showError(errorMessage);
        }
    };

    const openEditRoomModal = (room) => {
        setEditingRoom(room);
        roomEditForm.reset({
            room_number: room.room_number,
        });
        setIsRoomEditModalOpen(true);
    };

    const handleUpdateRoom = async (data) => {
        const result = await dispatch(updateRoom({ id: editingRoom.id, data }));
        if (result.type === 'room/updateRoom/fulfilled') {
            showSuccess('Room updated successfully!');
            setIsRoomEditModalOpen(false);
            setEditingRoom(null);
            dispatch(fetchRooms(selectedPG));
        } else if (result.type === 'room/updateRoom/rejected') {
            const errorMessage = typeof result.payload === 'string' ? result.payload : result.payload?.message || 'Failed to update room';
            showError(errorMessage);
        }
    };

    const handleDeleteRoom = (id) => {
        if (confirm('Delete this room? All beds in this room will also be deleted.')) {
            dispatch(deleteRoom(id));
        }
    };

    const handleCreateBed = async (data) => {
        const result = await dispatch(createBed(data));
        if (result.type === 'room/createBed/fulfilled') {
            showSuccess('Bed created successfully!');
            setIsBedCreateModalOpen(false);
            bedCreateForm.reset();
        } else if (result.type === 'room/createBed/rejected') {
            const errorMessage = typeof result.payload === 'string' ? result.payload : result.payload?.message || 'Failed to create bed';
            showError(errorMessage);
        }
    };

    const openEditBedModal = (bed) => {
        setEditingBed(bed);
        bedEditForm.reset({
            bed_number: bed.bed_number,
            rent: bed.rent,
            status: bed.status,
        });
        setIsBedEditModalOpen(true);
    };

    const handleUpdateBed = async (data) => {
        const result = await dispatch(updateBed({ id: editingBed.id, data }));
        if (result.type === 'room/updateBed/fulfilled') {
            showSuccess('Bed updated successfully!');
            setIsBedEditModalOpen(false);
            setEditingBed(null);
            dispatch(fetchBeds({ pg_id: selectedPG })); // Refresh bed list to show updated status
            dispatch(fetchPGs()); // Refresh PG stats
        } else if (result.type === 'room/updateBed/rejected') {
            const errorMessage = typeof result.payload === 'string' ? result.payload : result.payload?.message || 'Failed to update bed';
            showError(errorMessage);
        }
    };

    const handleDeleteBed = (id) => {
        if (confirm('Delete this bed?')) {
            dispatch(deleteBed(id));
        }
    };

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
                <Header />

                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Filter Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Room & Bed Management</h1>
                            <p className="text-slate-500 dark:text-white/60">Configure layout and pricing</p>
                        </div>

                        {/* PG Selector */}
                        <select
                            value={selectedPG}
                            onChange={(e) => setSelectedPG(e.target.value)}
                            className="bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 text-slate-900 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-400 outline-none min-w-[200px]"
                        >
                            {pgs.map((pg) => (
                                <option key={pg.id} value={pg.id} className="text-slate-900">
                                    {pg.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-4 mb-6 border-b border-slate-200 dark:border-white/10">
                        <button
                            onClick={() => setActiveTab('rooms')}
                            className={`px-6 py-3 font-medium transition-colors relative ${
                                activeTab === 'rooms'
                                    ? 'text-slate-900 dark:text-white'
                                    : 'text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white/60'
                            }`}
                        >
                            Rooms
                            {activeTab === 'rooms' && (
                                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-purple-500 to-pink-500"></div>
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab('beds')}
                            className={`px-6 py-3 font-medium transition-colors relative ${
                                activeTab === 'beds'
                                    ? 'text-slate-900 dark:text-white'
                                    : 'text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white/60'
                            }`}
                        >
                            Beds
                            {activeTab === 'beds' && (
                                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-purple-500 to-pink-500"></div>
                            )}
                        </button>
                    </div>

                    {/* Content Area */}
                    {loading && <div className="text-slate-900 dark:text-white text-center py-8">Loading...</div>}

                    {/* ROOMS VIEW */}
                    {activeTab === 'rooms' && !loading && (
                        <div className="space-y-6">
                            <div className="flex justify-end">
                                <button
                                    onClick={() => setIsRoomCreateModalOpen(true)}
                                    className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors flex items-center gap-2"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Add Room
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {rooms.map((room) => (
                                    <div
                                        key={room.id}
                                        className="glass-effect p-4 rounded-xl border border-slate-200 dark:border-white/10 flex justify-between items-center group"
                                    >
                                        <div>
                                            <p className="text-slate-500 dark:text-white/60 text-xs uppercase mb-1">Room Number</p>
                                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{room.room_number}</h3>
                                            <p className="text-slate-400 dark:text-white/40 text-sm mt-1">{room.total_beds || 0} Beds</p>
                                        </div>
                                        <div className="flex flex-col gap-1">
                                            <EditButton onClick={() => openEditRoomModal(room)} />
                                            <button
                                                onClick={() => handleDeleteRoom(room.id)}
                                                className="p-2 opacity-0 group-hover:opacity-100 text-slate-400 dark:text-white/40 hover:text-red-500 dark:hover:text-red-400 transition-all rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"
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
                                ))}
                            </div>
                        </div>
                    )}

                    {/* BEDS VIEW */}
                    {activeTab === 'beds' && !loading && (
                        <div className="space-y-6">
                            <div className="flex justify-end">
                                <button
                                    onClick={() => setIsBedCreateModalOpen(true)}
                                    className="px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors flex items-center gap-2"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Add Bed
                                </button>
                            </div>

                            {/* Desktop Table */}
                            <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                                <table className="w-full text-left text-slate-700 dark:text-white/80">
                                    <thead className="bg-slate-50 dark:bg-white/5 uppercase text-xs font-semibold text-slate-500 dark:text-white/60">
                                        <tr>
                                            <th className="px-6 py-4">Room No</th>
                                            <th className="px-6 py-4">Bed No</th>
                                            <th className="px-6 py-4">Rent</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                                        {beds.map((bed) => (
                                            <tr key={bed.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                                <td className="px-6 py-4 font-medium">{bed.room_number}</td>
                                                <td className="px-6 py-4">{bed.bed_number}</td>
                                                <td className="px-6 py-4 font-mono text-purple-600 dark:text-purple-400">₹{bed.rent}</td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`px-2 py-1 rounded text-xs font-medium border ${
                                                            bed.status === 'occupied'
                                                                ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                                                : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                                                        }`}
                                                    >
                                                        {bed.status.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <EditButton onClick={() => openEditBedModal(bed)} />
                                                        <button
                                                            onClick={() => handleDeleteBed(bed.id)}
                                                            className="text-slate-400 dark:text-white/40 hover:text-red-500 dark:hover:text-red-400 transition-colors text-sm"
                                                            title="Delete"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Cards */}
                            <div className="md:hidden space-y-4">
                                {beds.map((bed) => (
                                    <div
                                        key={bed.id}
                                        className="glass-effect p-4 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none"
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <p className="text-slate-500 dark:text-white/60 text-xs">
                                                    Room {bed.room_number} - Bed {bed.bed_number}
                                                </p>
                                                <p className="text-xl font-bold text-purple-600 dark:text-purple-400 mt-1">₹{bed.rent}</p>
                                            </div>
                                            <span
                                                className={`px-2 py-1 rounded text-xs font-medium ${
                                                    bed.status === 'occupied'
                                                        ? 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-transparent'
                                                        : 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 border border-yellow-200 dark:border-transparent'
                                                }`}
                                            >
                                                {bed.status.toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => openEditBedModal(bed)}
                                                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-white rounded-lg text-sm transition-colors"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteBed(bed.id)}
                                                className="flex-1 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-500/20 dark:hover:bg-red-500/30 text-red-500 dark:text-red-400 rounded-lg text-sm transition-colors"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </main>

                {/* Create Room Modal */}
                <Modal isOpen={isRoomCreateModalOpen} onClose={() => setIsRoomCreateModalOpen(false)} title="Add New Room" size="sm">
                    <form onSubmit={roomCreateForm.handleSubmit(handleCreateRoom)} className="space-y-4">
                        <div>
                            <label className="block text-sm text-slate-700 dark:text-white/80 mb-1">Room Number</label>
                            <input
                                {...roomCreateForm.register('room_number', { required: true })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400 focus:outline-none"
                                placeholder="e.g. 101, A1"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={roomCreateLoading}
                            className="w-full py-2 bg-purple-500 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center gap-2"
                        >
                            {roomCreateLoading ? (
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
                                'Create'
                            )}
                        </button>
                    </form>
                </Modal>

                {/* Edit Room Modal */}
                <Modal isOpen={isRoomEditModalOpen} onClose={() => setIsRoomEditModalOpen(false)} title="Edit Room" size="sm">
                    <form onSubmit={roomEditForm.handleSubmit(handleUpdateRoom)} className="space-y-4">
                        <div>
                            <label className="block text-sm text-slate-700 dark:text-white/80 mb-1">Room Number</label>
                            <input
                                {...roomEditForm.register('room_number', { required: true })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400 focus:outline-none"
                                placeholder="e.g. 101, A1"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={roomUpdateLoading}
                            className="w-full py-2 bg-purple-500 hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center gap-2"
                        >
                            {roomUpdateLoading ? (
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
                                'Update'
                            )}
                        </button>
                    </form>
                </Modal>

                {/* Create Bed Modal */}
                <Modal isOpen={isBedCreateModalOpen} onClose={() => setIsBedCreateModalOpen(false)} title="Add New Bed" size="sm">
                    <form onSubmit={bedCreateForm.handleSubmit(handleCreateBed)} className="space-y-4">
                        <div>
                            <label className="block text-sm text-slate-700 dark:text-white/80 mb-1">Select Room</label>
                            <select
                                {...bedCreateForm.register('room_id', { required: true })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-400 focus:outline-none"
                            >
                                <option value="" className="text-slate-900">
                                    Select Room
                                </option>
                                {rooms.map((room) => (
                                    <option key={room.id} value={room.id} className="text-slate-900">
                                        {room.room_number}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm text-slate-700 dark:text-white/80 mb-1">Bed Number</label>
                            <input
                                {...bedCreateForm.register('bed_number', { required: true })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-400 focus:outline-none"
                                placeholder="e.g. A, 1, Top"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-700 dark:text-white/80 mb-1">Rent Amount (₹)</label>
                            <input
                                type="number"
                                {...bedCreateForm.register('rent', { required: true, min: 0 })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-400 focus:outline-none"
                                placeholder="5000"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={bedCreateLoading}
                            className="w-full py-2 bg-pink-500 hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center gap-2"
                        >
                            {bedCreateLoading ? (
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
                                'Create'
                            )}
                        </button>
                    </form>
                </Modal>

                {/* Edit Bed Modal */}
                <Modal isOpen={isBedEditModalOpen} onClose={() => setIsBedEditModalOpen(false)} title="Edit Bed" size="sm">
                    <form onSubmit={bedEditForm.handleSubmit(handleUpdateBed)} className="space-y-4">
                        <div>
                            <label className="block text-sm text-slate-700 dark:text-white/80 mb-1">Bed Number</label>
                            <input
                                {...bedEditForm.register('bed_number', { required: true })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-400 focus:outline-none"
                                placeholder="e.g. A, 1, Top"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-700 dark:text-white/80 mb-1">Rent Amount (₹)</label>
                            <input
                                type="number"
                                {...bedEditForm.register('rent', { required: true, min: 0 })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-400 focus:outline-none"
                                placeholder="5000"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-700 dark:text-white/80 mb-1">Status</label>
                            <select
                                disabled
                                {...bedEditForm.register('status')}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-400 focus:outline-none"
                            >
                                <option value="vacant" className="text-slate-900">
                                    Vacant
                                </option>
                                <option value="occupied" className="text-slate-900">
                                    Occupied
                                </option>
                            </select>
                        </div>
                        <button
                            type="submit"
                            disabled={bedUpdateLoading}
                            className="w-full py-2 bg-pink-500 hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center gap-2"
                        >
                            {bedUpdateLoading ? (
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
                                'Update'
                            )}
                        </button>
                    </form>
                </Modal>
            </div>
        </ProtectedRoute>
    );
}
