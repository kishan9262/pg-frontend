'use client';

import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
    fetchDeposits,
    fetchDepositStats,
    createDeposit,
    updateDeposit,
    deleteDeposit,
    addPayment,
    fetchPaymentHistory,
} from '@/store/slices/depositSlice';
import { fetchTenants } from '@/store/slices/tenantSlice';
import { fetchPGs } from '@/store/slices/pgSlice';
import { showSuccess, showError } from '@/lib/toast';
import Modal from '@/components/Modal';
import EditButton from '@/components/EditButton';
import StatCard from '@/components/StatCard';
import DepositFilters from '@/components/DepositFilters';

export default function DepositDetailsTab() {
    const dispatch = useDispatch();
    const { deposits, depositStats, loading, createLoading, paymentLoading, deleteLoading } = useSelector((state) => state.deposit);
    const { tenants } = useSelector((state) => state.tenant);
    const { pgs } = useSelector((state) => state.pg);

    const [filters, setFilters] = useState({
        search: '',
        pg_id: '',
        status: 'all',
        deposit_type: 'all', // Kept for consistency but effectively only 'security' matters now
    });

    const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedTenant, setSelectedTenant] = useState(null);
    const [selectedDeposit, setSelectedDeposit] = useState(null);
    const [depositToDelete, setDepositToDelete] = useState(null);
    const [selectedPgForConfig, setSelectedPgForConfig] = useState(''); // New state for Config Modal PG selection
    const [paymentHistory, setPaymentHistory] = useState([]);

    const configForm = useForm();
    const paymentForm = useForm();

    // Watch security deposit input for real-time calculation
    const watchSecurityDeposit = configForm.watch('security_deposit');
    const watchTenantId = configForm.watch('tenant_id');

    useEffect(() => {
        dispatch(fetchDeposits());
        dispatch(fetchDepositStats());
        dispatch(fetchTenants()); // Need tenants for dropdowns
        dispatch(fetchPGs());
    }, [dispatch]);

    useEffect(() => {
        // Debounce filters if needed, but for now just refetch
        const apiFilters = {};
        if (filters.pg_id) apiFilters.pg_id = filters.pg_id;

        // Note: Client-side filtering for search/status/type since backend handles basic filters
        dispatch(fetchDeposits(apiFilters));
        dispatch(fetchDepositStats(apiFilters));
    }, [filters.pg_id, dispatch]);

    // Client-side filtering
    const filteredDeposits = useMemo(() => {
        return deposits.filter((d) => {
            // Search
            if (filters.search && !d.tenant_name.toLowerCase().includes(filters.search.toLowerCase())) return false;

            // Status
            if (filters.status !== 'all') {
                const securityPending = d.security_deposit - d.security_paid > 0;
                const isPaid = !securityPending;

                if (filters.status === 'paid' && !isPaid) return false;
                if (filters.status === 'pending' && isPaid) return false;
            }

            return true;
        });
    }, [deposits, filters]);

    // Derived state for Config Modal
    const configTenantDeposit = useMemo(() => {
        if (!watchTenantId) return null;
        return deposits.find((d) => d.tenant_id == watchTenantId);
    }, [watchTenantId, deposits]);

    const calculatedPaid = configTenantDeposit?.security_paid || 0;
    const calculatedRemaining = (parseFloat(watchSecurityDeposit) || 0) - calculatedPaid;

    const handleOpenConfig = (deposit = null) => {
        setSelectedDeposit(deposit);
        // If editing, skip PG selection and pre-fill
        if (deposit) {
            setSelectedTenant(null); // Not needed for edit mode
            configForm.reset({
                tenant_id: deposit.tenant_id,
                security_deposit: deposit.security_deposit,
            });
            // We might want to set PG for visual consistency but it's locked in edit usually
        } else {
            // New Entry
            setSelectedTenant(null);
            setSelectedPgForConfig('');
            configForm.reset({
                tenant_id: '',
                security_deposit: '',
            });
        }
        setIsConfigModalOpen(true);
    };

    const handleConfigSubmit = async (data) => {
        if (selectedDeposit) {
            // Update
            const result = await dispatch(
                updateDeposit({
                    tenantId: selectedDeposit.tenant_id,
                    data: {
                        security_deposit: data.security_deposit || 0,
                    },
                })
            );

            if (result.type === 'deposit/updateDeposit/fulfilled') {
                showSuccess('Deposit configuration updated');
                setIsConfigModalOpen(false);
                refreshData();
            } else {
                showError('Failed to update configuration');
            }
        } else {
            // Create
            const result = await dispatch(createDeposit(data));
            if (result.type === 'deposit/createDeposit/fulfilled') {
                showSuccess('Deposit configuration created');
                setIsConfigModalOpen(false);
                refreshData();
            } else {
                const errorMsg = result.payload?.message || 'Failed to create configuration';
                showError(errorMsg);
            }
        }
    };

    const handleOpenPayment = (deposit) => {
        setSelectedDeposit(deposit);
        paymentForm.reset({
            amount: '',
            payment_date: new Date().toISOString().split('T')[0],
            // payment_type removed (implied security_deposit)
            // payment_mode removed/simplified if requested, but maintaining for record keeping
            payment_mode: 'cash',
            remarks: '',
        });
        setIsPaymentModalOpen(true);
    };

    const handlePaymentSubmit = async (data) => {
        // Frontend Validation
        const pendingAmount = selectedDeposit.security_deposit - selectedDeposit.security_paid;
        if (parseFloat(data.amount) > pendingAmount) {
            showError(`Amount exceeds pending deposit (₹${pendingAmount})`);
            return;
        }

        const payload = {
            ...data,
            tenant_id: selectedDeposit.tenant_id,
            payment_type: 'security_deposit',
        };

        const result = await dispatch(addPayment(payload));
        if (result.type === 'deposit/addPayment/fulfilled') {
            showSuccess('Payment recorded successfully');
            setIsPaymentModalOpen(false);
            refreshData();
        } else {
            const errorMsg = result.payload?.message || result.payload || 'Failed to record payment';
            showError(errorMsg);
        }
    };

    const handleViewHistory = async (deposit) => {
        setSelectedDeposit(deposit);
        const result = await dispatch(fetchPaymentHistory(deposit.tenant_id));
        if (result.payload) {
            setPaymentHistory(result.payload);
            setIsHistoryModalOpen(true);
        }
    };

    const handleDeleteClick = (deposit) => {
        setDepositToDelete(deposit);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!depositToDelete) return;

        const result = await dispatch(deleteDeposit(depositToDelete.tenant_id));
        if (result.type === 'deposit/deleteDeposit/fulfilled') {
            showSuccess('Deposit configuration deleted');
            setIsDeleteModalOpen(false);
            setDepositToDelete(null);
            refreshData();
        } else {
            const errorMsg = result.payload?.message || 'Failed to delete configuration';
            showError(errorMsg);
        }
    };

    const refreshData = () => {
        dispatch(fetchDeposits(filters.pg_id ? { pg_id: filters.pg_id } : {}));
        dispatch(fetchDepositStats(filters.pg_id ? { pg_id: filters.pg_id } : {}));
    };

    // Calculate progress percentage
    const getProgress = (total, paid) => {
        if (!total || total == 0) return 100;
        const percent = (paid / total) * 100;
        return Math.min(100, Math.max(0, percent));
    };

    // Filter tenants for Config Modal based on selected PG
    const availableTenants = useMemo(() => {
        if (!selectedPgForConfig) return [];
        return tenants.filter((t) => t.pg_id == selectedPgForConfig);
    }, [tenants, selectedPgForConfig]);

    return (
        <div className="animate-fade-in space-y-6">
            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Total Security Collected"
                    value={`₹${depositStats?.total_security_collected?.toLocaleString() || 0}`}
                    color="green"
                />
                <StatCard title="Security Pending" value={`₹${depositStats?.pending_security?.toLocaleString() || 0}`} color="orange" />
            </div>

            {/* Filters */}
            <DepositFilters filters={filters} onFilterChange={setFilters} pgs={pgs} />

            {/* Header / Add Action */}
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Tenant Deposits</h2>
                <button
                    onClick={() => handleOpenConfig()}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 dark:bg-white/10 dark:hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors"
                >
                    Setup New Deposit
                </button>
            </div>

            {/* Desktop Table - Cleaned up */}
            <div className="hidden md:block glass-effect rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-slate-600 dark:text-white/80">
                        <thead className="bg-slate-100 dark:bg-white/5 uppercase text-xs font-semibold text-slate-500 dark:text-white/60">
                            <tr>
                                <th className="px-6 py-4 w-1/3">Tenant / PG</th>
                                <th className="px-6 py-4 w-1/3">Security Deposit</th>
                                <th className="px-6 py-4 w-1/3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {filteredDeposits.map((deposit) => {
                                const secProgress = getProgress(deposit.security_deposit, deposit.security_paid);

                                return (
                                    <tr key={deposit.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-medium text-slate-900 dark:text-white">{deposit.tenant_name}</p>
                                                <p className="text-xs text-slate-500 dark:text-white/50">
                                                    {deposit.pg_name} • Room {deposit.room_number}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1 max-w-xs">
                                                <div className="flex justify-between text-xs mb-1">
                                                    <span>
                                                        ₹{deposit.security_paid} / ₹{deposit.security_deposit}
                                                    </span>
                                                    <span className={secProgress >= 100 ? 'text-green-500' : 'text-orange-500'}>
                                                        {Math.round(secProgress)}%
                                                    </span>
                                                </div>
                                                <div className="w-full bg-slate-200 dark:bg-white/10 rounded-full h-1.5 overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${
                                                            secProgress >= 100 ? 'bg-green-500' : 'bg-orange-500'
                                                        }`}
                                                        style={{ width: `${secProgress}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleOpenPayment(deposit)}
                                                    className="p-2 bg-green-50 hover:bg-green-100 dark:bg-green-500/20 dark:hover:bg-green-500/30 text-green-600 dark:text-green-400 rounded-lg text-xs font-medium transition-colors"
                                                    title="Add Payment"
                                                >
                                                    Pay
                                                </button>
                                                <button
                                                    onClick={() => handleViewHistory(deposit)}
                                                    className="p-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-500/20 dark:hover:bg-blue-500/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-medium transition-colors"
                                                    title="History"
                                                >
                                                    History
                                                </button>
                                                <EditButton onClick={() => handleOpenConfig(deposit)} />
                                                <button
                                                    onClick={() => handleDeleteClick(deposit)}
                                                    className="p-2 text-slate-500 dark:text-white/40 hover:text-red-500 dark:hover:text-red-400 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                                                    title="Delete Configuration"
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
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile Cards - Cleaned up */}
            <div className="md:hidden space-y-4">
                {filteredDeposits.map((deposit) => (
                    <div key={deposit.id} className="glass-effect p-4 rounded-xl border border-slate-200 dark:border-white/10">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{deposit.tenant_name}</h3>
                                <p className="text-slate-500 dark:text-white/60 text-sm">{deposit.pg_name}</p>
                            </div>
                            <div className="flex gap-2">
                                <EditButton onClick={() => handleOpenConfig(deposit)} />
                                <button
                                    onClick={() => handleDeleteClick(deposit)}
                                    className="p-2 text-slate-500 dark:text-white/40 hover:text-red-500 dark:hover:text-red-400 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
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

                        <div className="space-y-4 mb-4">
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-slate-500 dark:text-white/60">Security Deposit</span>
                                    <span className="text-slate-900 dark:text-white">
                                        ₹{deposit.security_paid} / ₹{deposit.security_deposit}
                                    </span>
                                </div>
                                <div className="w-full bg-slate-200 dark:bg-white/10 rounded-full h-1.5">
                                    <div
                                        className="h-full rounded-full bg-orange-500"
                                        style={{ width: `${Math.min(100, (deposit.security_paid / deposit.security_deposit) * 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => handleOpenPayment(deposit)}
                                className="py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors"
                            >
                                Add Payment
                            </button>
                            <button
                                onClick={() => handleViewHistory(deposit)}
                                className="py-2 bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-white rounded-lg text-sm font-medium transition-colors"
                            >
                                View History
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Config Modal - Redesigned Flow */}
            <Modal isOpen={isConfigModalOpen} onClose={() => setIsConfigModalOpen(false)} title="Deposit Configuration">
                <form onSubmit={configForm.handleSubmit(handleConfigSubmit)} className="space-y-6">
                    {!selectedDeposit ? (
                        <>
                            {/* Step 1: Select PG */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Select PG</label>
                                <select
                                    value={selectedPgForConfig}
                                    onChange={(e) => {
                                        setSelectedPgForConfig(e.target.value);
                                        configForm.setValue('tenant_id', ''); // Reset tenant when PG changes
                                    }}
                                    className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg"
                                >
                                    <option value="">Select PG</option>
                                    {pgs.map((pg) => (
                                        <option key={pg.id} value={pg.id}>
                                            {pg.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Step 2: Select Tenant */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Select Tenant</label>
                                <select
                                    {...configForm.register('tenant_id', { required: 'Tenant is required' })}
                                    disabled={!selectedPgForConfig}
                                    className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg disabled:opacity-50"
                                >
                                    <option value="">Select Tenant</option>
                                    {availableTenants.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </>
                    ) : (
                        // Edit Mode just shows tenant name
                        <div className="p-3 bg-slate-100 dark:bg-white/5 rounded-lg">
                            <p className="text-sm text-slate-500">Tenant</p>
                            <p className="font-semibold text-slate-900 dark:text-white">{selectedDeposit.tenant_name}</p>
                        </div>
                    )}

                    {/* Step 3: Amount & Real-time Stats */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">
                            Total Security Deposit Amount
                        </label>
                        <input
                            type="number"
                            {...configForm.register('security_deposit', { required: 'Amount is required' })}
                            className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-lg font-semibold"
                            placeholder="0"
                        />
                    </div>

                    {/* Real-time Display */}
                    {(watchTenantId || selectedDeposit) && (
                        <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5">
                            <div>
                                <p className="text-xs text-slate-500 dark:text-white/60 mb-1">Security Paid</p>
                                <p className="text-xl font-bold text-green-600 dark:text-green-400">₹{calculatedPaid.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 dark:text-white/60 mb-1">Remaining</p>
                                <p className={`text-xl font-bold ${calculatedRemaining > 0 ? 'text-orange-500' : 'text-slate-400'}`}>
                                    ₹{Math.max(0, calculatedRemaining).toLocaleString()}
                                </p>
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={createLoading}
                        className="w-full py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg shadow-lg"
                    >
                        {createLoading ? 'Saving...' : 'Save Configuration'}
                    </button>
                </form>
            </Modal>

            {/* Payment Modal - Simplified */}
            <Modal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} title="Record Payment">
                <form onSubmit={paymentForm.handleSubmit(handlePaymentSubmit)} className="space-y-4">
                    <div>
                        <p className="text-sm text-slate-500 mb-2">
                            Recording payment for{' '}
                            <span className="font-semibold text-slate-900 dark:text-white">{selectedDeposit?.tenant_name}</span>
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Amount</label>
                        <input
                            type="number"
                            {...paymentForm.register('amount', { required: 'Amount is required' })}
                            className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Date</label>
                        <input
                            type="date"
                            {...paymentForm.register('payment_date', { required: true })}
                            className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg dark-date-picker"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Mode</label>
                        <select
                            {...paymentForm.register('payment_mode')}
                            className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg"
                        >
                            <option value="cash">Cash</option>
                            <option value="upi">UPI</option>
                            <option value="bank_transfer">Bank Transfer</option>
                            <option value="cheque">Cheque</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={paymentLoading}
                        className="w-full py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg shadow-lg mt-4"
                    >
                        {paymentLoading ? 'Processing...' : 'Record Payment'}
                    </button>
                </form>
            </Modal>

            {/* History Modal */}
            <Modal isOpen={isHistoryModalOpen} onClose={() => setIsHistoryModalOpen(false)} title="Payment History">
                <div className="space-y-4">
                    <div className="border-b border-slate-200 dark:border-white/10 pb-4">
                        <h3 className="font-semibold text-lg text-slate-900 dark:text-white">{selectedDeposit?.tenant_name}</h3>
                        <p className="text-sm text-slate-500">Deposit Payment History</p>
                    </div>

                    <div className="max-h-96 overflow-y-auto">
                        {paymentHistory.length === 0 ? (
                            <p className="text-center text-slate-500 py-4">No payments recorded yet.</p>
                        ) : (
                            <div className="space-y-3">
                                {paymentHistory.map((payment) => (
                                    <div
                                        key={payment.id}
                                        className="bg-slate-50 dark:bg-white/5 p-3 rounded-lg border border-slate-100 dark:border-white/5"
                                    >
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-medium text-slate-900 dark:text-white">₹{payment.amount}</p>
                                                <p className="text-xs text-slate-500 capitalize">{payment.payment_mode}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm text-slate-600 dark:text-slate-300">
                                                    {new Date(payment.payment_date).toLocaleDateString()}
                                                </p>
                                                <span
                                                    className={`text-xs px-2 py-0.5 rounded ${
                                                        payment.status === 'completed'
                                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                            : 'bg-yellow-100 text-yellow-700'
                                                    }`}
                                                >
                                                    {payment.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Confirm Deletion">
                <div className="space-y-4">
                    <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-100 dark:border-red-900/30">
                        <div className="flex items-start gap-3">
                            <div className="text-red-500 dark:text-red-400">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                    />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-semibold text-red-700 dark:text-red-300">Warning</h4>
                                <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                                    Are you sure you want to delete the deposit configuration for{' '}
                                    <span className="font-bold">{depositToDelete?.tenant_name}</span>?
                                </p>
                                <p className="text-xs text-red-500 dark:text-red-400 mt-2">
                                    This will remove the deposit tracking for this tenant. Any collected payments will remain in the
                                    database but will not be linked to a deposit goal.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-2">
                        <button
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-white rounded-lg text-sm font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirmDelete}
                            disabled
                            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-red-500/20"
                        >
                            {deleteLoading ? 'Deleting...' : 'Delete Configuration'}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
