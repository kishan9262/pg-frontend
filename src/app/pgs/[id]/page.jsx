'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { fetchPGHierarchy } from '@/store/slices/pgSlice';
import { updateRoom, updateBed } from '@/store/slices/roomSlice';
import ProtectedRoute from '@/components/ProtectedRoute';
import Header from '@/components/Header';
import Modal from '@/components/Modal';
import EditButton from '@/components/EditButton';
import { useForm } from 'react-hook-form';

export default function PGDetailsPage({ params }) {
    const router = useRouter();
    const dispatch = useDispatch();
    const { pgHierarchy, loading } = useSelector((state) => state.pg);
    const [expandedRooms, setExpandedRooms] = useState({});
    const [isEditRoomModalOpen, setIsEditRoomModalOpen] = useState(false);
    const [isEditBedModalOpen, setIsEditBedModalOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState(null);
    const [editingBed, setEditingBed] = useState(null);

    const roomForm = useForm();
    const bedForm = useForm();

    useEffect(() => {
        if (params.id) {
            dispatch(fetchPGHierarchy(params.id));
        }
    }, [dispatch, params.id]);

    const toggleRoom = (roomId) => {
        setExpandedRooms((prev) => ({
            ...prev,
            [roomId]: !prev[roomId],
        }));
    };

    const openEditRoomModal = (room) => {
        setEditingRoom(room);
        roomForm.reset({
            room_number: room.room_number,
        });
        setIsEditRoomModalOpen(true);
    };

    const onEditRoomSubmit = async (data) => {
        const result = await dispatch(updateRoom({ id: editingRoom.id, data }));
        if (result.type === 'room/updateRoom/fulfilled') {
            setIsEditRoomModalOpen(false);
            setEditingRoom(null);
            dispatch(fetchPGHierarchy(params.id)); // Refresh hierarchy
        }
    };

    const openEditBedModal = (bed) => {
        setEditingBed(bed);
        bedForm.reset({
            bed_number: bed.bed_number,
            rent: bed.rent,
            status: bed.status,
        });
        setIsEditBedModalOpen(true);
    };

    const onEditBedSubmit = async (data) => {
        const result = await dispatch(updateBed({ id: editingBed.id, data }));
        if (result.type === 'room/updateBed/fulfilled') {
            setIsEditBedModalOpen(false);
            setEditingBed(null);
            dispatch(fetchPGHierarchy(params.id)); // Refresh hierarchy to show updated bed status
        }
    };

    if (loading) {
        return (
            <ProtectedRoute>
                <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
                    <Header />
                    <div className="flex items-center justify-center h-96">
                        <div className="w-16 h-16 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                </div>
            </ProtectedRoute>
        );
    }

    if (!pgHierarchy) {
        return (
            <ProtectedRoute>
                <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
                    <Header />
                    <div className="flex items-center justify-center h-96">
                        <p className="text-slate-500 dark:text-white/60">PG not found</p>
                    </div>
                </div>
            </ProtectedRoute>
        );
    }

    const { stats } = pgHierarchy;

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
                <Header />

                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Back Button */}
                    <button
                        onClick={() => router.back()}
                        className="mb-4 flex items-center gap-2 text-slate-500 dark:text-white/60 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to PGs
                    </button>

                    {/* PG Header */}
                    <div className="glass-effect rounded-xl p-6 border border-slate-200 dark:border-white/10 mb-8 shadow-sm dark:shadow-none">
                        <div className="flex items-start justify-between mb-6">
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{pgHierarchy.name}</h1>
                                <div className="flex items-center gap-2 text-slate-500 dark:text-white/60">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                                    <span>{pgHierarchy.location}</span>
                                </div>
                            </div>
                        </div>

                        {/* Statistics */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center p-4 bg-slate-50 dark:bg-white/5 rounded-lg border border-slate-100 dark:border-transparent">
                                <p className="text-slate-500 dark:text-white/60 text-sm mb-1">Total Rooms</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total_rooms || 0}</p>
                            </div>
                            <div className="text-center p-4 bg-slate-50 dark:bg-white/5 rounded-lg border border-slate-100 dark:border-transparent">
                                <p className="text-slate-500 dark:text-white/60 text-sm mb-1">Total Beds</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total_beds || 0}</p>
                            </div>
                            <div className="text-center p-4 bg-slate-50 dark:bg-white/5 rounded-lg border border-slate-100 dark:border-transparent">
                                <p className="text-slate-500 dark:text-white/60 text-sm mb-1">Occupied</p>
                                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.occupied_beds || 0}</p>
                            </div>
                            <div className="text-center p-4 bg-slate-50 dark:bg-white/5 rounded-lg border border-slate-100 dark:border-transparent">
                                <p className="text-slate-500 dark:text-white/60 text-sm mb-1">Vacant</p>
                                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.vacant_beds || 0}</p>
                            </div>
                        </div>
                    </div>

                    {/* Rooms and Beds */}
                    <div className="space-y-4">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Rooms & Beds</h2>

                        {pgHierarchy.rooms && pgHierarchy.rooms.length > 0 ? (
                            pgHierarchy.rooms.map((room) => (
                                <div
                                    key={room.id}
                                    className="glass-effect rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm dark:shadow-none"
                                >
                                    {/* Room Header */}
                                    <div
                                        className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                                        onClick={() => toggleRoom(room.id)}
                                    >
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className="flex items-center gap-2">
                                                <svg
                                                    className={`w-5 h-5 text-slate-500 dark:text-white/60 transition-transform ${
                                                        expandedRooms[room.id] ? 'rotate-90' : ''
                                                    }`}
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                                                    Room {room.room_number}
                                                </h3>
                                            </div>
                                            <div className="flex gap-4 text-sm text-slate-500 dark:text-white/60">
                                                <span>{room.total_beds || 0} beds</span>
                                                <span className="text-green-600 dark:text-green-400">
                                                    {room.occupied_beds || 0} occupied
                                                </span>
                                                <span className="text-yellow-600 dark:text-yellow-400">{room.vacant_beds || 0} vacant</span>
                                            </div>
                                        </div>
                                        <EditButton
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                openEditRoomModal(room);
                                            }}
                                        />
                                    </div>

                                    {/* Beds List (Expandable) */}
                                    {expandedRooms[room.id] && (
                                        <div className="border-t border-slate-200 dark:border-white/10 p-4 bg-slate-50 dark:bg-white/5">
                                            {room.beds && room.beds.length > 0 ? (
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    {room.beds.map((bed) => (
                                                        <div
                                                            key={bed.id}
                                                            className="p-4 bg-white dark:bg-white/5 rounded-lg border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition-colors"
                                                        >
                                                            <div className="flex items-start justify-between mb-2">
                                                                <div>
                                                                    <p className="text-slate-900 dark:text-white font-semibold">
                                                                        Bed {bed.bed_number}{' '}
                                                                        {bed.tenant_name && (
                                                                            <span className="text-sm font-normal text-slate-500 dark:text-white/60">
                                                                                ({bed.tenant_name})
                                                                            </span>
                                                                        )}
                                                                    </p>
                                                                    <p className="text-purple-600 dark:text-purple-400 text-sm font-mono">
                                                                        ₹{bed.rent}/month
                                                                    </p>
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <span
                                                                        className={`px-2 py-1 rounded text-xs font-medium ${
                                                                            bed.status === 'occupied'
                                                                                ? 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400 border border-green-200 dark:border-transparent'
                                                                                : 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 border border-yellow-200 dark:border-transparent'
                                                                        }`}
                                                                    >
                                                                        {bed.status.toUpperCase()}
                                                                    </span>
                                                                    <EditButton onClick={() => openEditBedModal(bed)} className="ml-1" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-slate-400 dark:text-white/40 text-center py-4">No beds in this room</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 bg-white/50 dark:bg-white/5 rounded-xl border-2 border-dashed border-slate-300 dark:border-white/10">
                                <p className="text-slate-500 dark:text-white/60">No rooms found. Add rooms from the Rooms & Beds page.</p>
                            </div>
                        )}
                    </div>
                </main>

                {/* Edit Room Modal */}
                <Modal isOpen={isEditRoomModalOpen} onClose={() => setIsEditRoomModalOpen(false)} title="Edit Room" size="sm">
                    <form onSubmit={roomForm.handleSubmit(onEditRoomSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Room Number</label>
                            <input
                                {...roomForm.register('room_number', { required: 'Room number is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-purple-400 focus:outline-none"
                                placeholder="e.g. 101, A1"
                            />
                            {roomForm.formState.errors.room_number && (
                                <p className="text-red-400 text-sm mt-1">{roomForm.formState.errors.room_number.message}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-lg shadow-lg"
                        >
                            Update Room
                        </button>
                    </form>
                </Modal>

                {/* Edit Bed Modal */}
                <Modal isOpen={isEditBedModalOpen} onClose={() => setIsEditBedModalOpen(false)} title="Edit Bed" size="sm">
                    <form onSubmit={bedForm.handleSubmit(onEditBedSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Bed Number</label>
                            <input
                                {...bedForm.register('bed_number', { required: 'Bed number is required' })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-400 focus:outline-none"
                                placeholder="e.g. A, 1, Top"
                            />
                            {bedForm.formState.errors.bed_number && (
                                <p className="text-red-400 text-sm mt-1">{bedForm.formState.errors.bed_number.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Rent Amount (₹)</label>
                            <input
                                type="number"
                                {...bedForm.register('rent', { required: 'Rent is required', min: 0 })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-pink-400 focus:outline-none"
                                placeholder="5000"
                            />
                            {bedForm.formState.errors.rent && (
                                <p className="text-red-400 text-sm mt-1">{bedForm.formState.errors.rent.message}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Status</label>
                            <select
                                disabled
                                {...bedForm.register('status')}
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
                            className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-semibold rounded-lg shadow-lg"
                        >
                            Update Bed
                        </button>
                    </form>
                </Modal>
            </div>
        </ProtectedRoute>
    );
}
