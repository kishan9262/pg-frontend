'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchExpenses, createExpense, updateExpense, deleteExpense } from '@/store/slices/expenseSlice';
import { fetchPGs } from '@/store/slices/pgSlice';
import { showSuccess, showError } from '@/lib/toast';
import ProtectedRoute from '@/components/ProtectedRoute';
import Header from '@/components/Header';
import Modal from '@/components/Modal';
import EditButton from '@/components/EditButton';

export default function ExpensesPage() {
    const dispatch = useDispatch();
    const { expenses, loading, createLoading, updateLoading } = useSelector((state) => state.expense);
    const { pgs } = useSelector((state) => state.pg);

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);
    const [selectedPG, setSelectedPG] = useState('');

    const createForm = useForm();
    const editForm = useForm();

    useEffect(() => {
        dispatch(fetchExpenses(selectedPG ? { pg_id: selectedPG } : {}));
        dispatch(fetchPGs());
    }, [dispatch, selectedPG]);

    const onCreateSubmit = async (data) => {
        const result = await dispatch(createExpense(data));
        if (result.type === 'expense/createExpense/fulfilled') {
            showSuccess('Expense added successfully!');
            setIsCreateModalOpen(false);
            createForm.reset();
            dispatch(fetchExpenses(selectedPG ? { pg_id: selectedPG } : {}));
        } else if (result.type === 'expense/createExpense/rejected') {
            const errorMessage = typeof result.payload === 'string' ? result.payload : result.payload?.message || 'Failed to add expense';
            showError(errorMessage);
        }
    };

    const openEditModal = (expense) => {
        setEditingExpense(expense);
        editForm.reset({
            type: expense.type,
            pg_id: expense.pg_id || '',
            amount: expense.amount,
            date: expense.date,
            description: expense.description || '',
        });
        setIsEditModalOpen(true);
    };

    const onEditSubmit = async (data) => {
        const result = await dispatch(updateExpense({ id: editingExpense.id, data }));
        if (result.type === 'expense/updateExpense/fulfilled') {
            showSuccess('Expense updated successfully!');
            setIsEditModalOpen(false);
            setEditingExpense(null);
            dispatch(fetchExpenses(selectedPG ? { pg_id: selectedPG } : {}));
        } else if (result.type === 'expense/updateExpense/rejected') {
            const errorMessage =
                typeof result.payload === 'string' ? result.payload : result.payload?.message || 'Failed to update expense';
            showError(errorMessage);
        }
    };

    const handleDelete = async (id) => {
        if (confirm('Delete this expense record?')) {
            await dispatch(deleteExpense(id));
        }
    };

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
                <Header />

                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Expense Tracking</h1>
                            <p className="text-slate-500 dark:text-white/60">Monitor daily expenditures</p>
                        </div>

                        <div className="flex gap-4 w-full md:w-auto">
                            <select
                                value={selectedPG}
                                onChange={(e) => setSelectedPG(e.target.value)}
                                className="bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 text-slate-900 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none flex-1 md:flex-none"
                            >
                                <option value="" className="text-slate-900">
                                    All PGs
                                </option>
                                {pgs.map((pg) => (
                                    <option key={pg.id} value={pg.id} className="text-slate-900">
                                        {pg.name}
                                    </option>
                                ))}
                            </select>

                            <button
                                onClick={() => setIsCreateModalOpen(true)}
                                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold rounded-lg transition-all shadow-lg flex items-center gap-2 whitespace-nowrap"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Add Expense
                            </button>
                        </div>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden md:block glass-effect rounded-xl border border-slate-200 dark:border-white/10 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-slate-600 dark:text-white/80">
                                <thead className="bg-slate-100 dark:bg-white/5 uppercase text-xs font-semibold text-slate-500 dark:text-white/60">
                                    <tr>
                                        <th className="px-6 py-4">Date</th>
                                        <th className="px-6 py-4">Type</th>
                                        <th className="px-6 py-4">Description</th>
                                        <th className="px-6 py-4">PG</th>
                                        <th className="px-6 py-4">Amount</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                                    {expenses.map((expense) => (
                                        <tr key={expense.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 text-slate-900 dark:text-white">
                                                {new Date(expense.date).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 bg-slate-100 dark:bg-white/10 rounded text-xs border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white">
                                                    {expense.type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">{expense.description}</td>
                                            <td className="px-6 py-4">{expense.pg_name || 'General'}</td>
                                            <td className="px-6 py-4 font-mono text-red-500 dark:text-red-400 font-medium">
                                                -₹{expense.amount}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <EditButton onClick={() => openEditModal(expense)} />
                                                    <button
                                                        onClick={() => handleDelete(expense.id)}
                                                        className="text-slate-400 hover:text-red-500 dark:text-white/40 dark:hover:text-red-400 transition-colors"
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
                                            </td>
                                        </tr>
                                    ))}
                                    {expenses.length === 0 && !loading && (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-12 text-center text-white/40">
                                                No expenses recorded found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Mobile Cards */}
                    <div className="md:hidden space-y-4">
                        {expenses.map((expense) => (
                            <div
                                key={expense.id}
                                className="glass-effect p-4 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <span className="px-2 py-1 bg-slate-100 dark:bg-white/10 rounded text-xs border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white">
                                            {expense.type}
                                        </span>
                                        <p className="text-xl font-bold text-red-500 dark:text-red-400 mt-2">-₹{expense.amount}</p>
                                    </div>
                                    <EditButton onClick={() => openEditModal(expense)} />
                                </div>
                                <div className="space-y-2 mb-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500 dark:text-white/60">Date:</span>
                                        <span className="text-slate-900 dark:text-white">
                                            {new Date(expense.date).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500 dark:text-white/60">PG:</span>
                                        <span className="text-slate-900 dark:text-white">{expense.pg_name || 'General'}</span>
                                    </div>
                                    {expense.description && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500 dark:text-white/60">Description:</span>
                                            <span className="text-slate-900 dark:text-white text-right">{expense.description}</span>
                                        </div>
                                    )}
                                </div>
                                <button
                                    onClick={() => handleDelete(expense.id)}
                                    className="w-full py-2 bg-red-50 hover:bg-red-100 dark:bg-red-500/20 dark:hover:bg-red-500/30 text-red-500 dark:text-red-400 rounded-lg text-sm transition-colors"
                                >
                                    Delete Expense
                                </button>
                            </div>
                        ))}
                        {expenses.length === 0 && !loading && (
                            <div className="text-center py-12 bg-white/5 rounded-xl border-2 border-dashed border-white/10">
                                <p className="text-white/60">No expenses recorded found.</p>
                            </div>
                        )}
                    </div>
                </main>

                {/* Add Expense Modal */}
                <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Add Expense">
                    <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Purpose/Type</label>
                            <select
                                {...createForm.register('type', { required: true })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            >
                                <option value="Maintenance" className="text-slate-900">
                                    Maintenance
                                </option>
                                <option value="Electricity" className="text-slate-900">
                                    Electricity
                                </option>
                                <option value="Water" className="text-slate-900">
                                    Water
                                </option>
                                <option value="Cleaning" className="text-slate-900">
                                    Cleaning
                                </option>
                                <option value="Internet" className="text-slate-900">
                                    Internet
                                </option>
                                <option value="Other" className="text-slate-900">
                                    Other
                                </option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">PG (Optional)</label>
                            <select
                                {...createForm.register('pg_id')}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            >
                                <option value="" className="text-slate-900">
                                    General Expense
                                </option>
                                {pgs.map((pg) => (
                                    <option key={pg.id} value={pg.id} className="text-slate-900">
                                        {pg.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Amount (₹)</label>
                            <input
                                type="number"
                                {...createForm.register('amount', { required: 'Amount is required', min: 0 })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Date</label>
                            <input
                                type="date"
                                {...createForm.register('date', { required: true })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none dark-date-picker"
                                defaultValue={new Date().toISOString().split('T')[0]}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Description</label>
                            <textarea
                                {...createForm.register('description')}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none h-20 resize-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={createLoading}
                            className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg flex items-center justify-center gap-2 mt-4"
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
                                'Add Expense'
                            )}
                        </button>
                    </form>
                </Modal>

                {/* Edit Expense Modal */}
                <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Expense">
                    <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Purpose/Type</label>
                            <select
                                {...editForm.register('type', { required: true })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            >
                                <option value="Maintenance" className="text-slate-900">
                                    Maintenance
                                </option>
                                <option value="Electricity" className="text-slate-900">
                                    Electricity
                                </option>
                                <option value="Water" className="text-slate-900">
                                    Water
                                </option>
                                <option value="Cleaning" className="text-slate-900">
                                    Cleaning
                                </option>
                                <option value="Internet" className="text-slate-900">
                                    Internet
                                </option>
                                <option value="Other" className="text-slate-900">
                                    Other
                                </option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">PG (Optional)</label>
                            <select
                                {...editForm.register('pg_id')}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            >
                                <option value="" className="text-slate-900">
                                    General Expense
                                </option>
                                {pgs.map((pg) => (
                                    <option key={pg.id} value={pg.id} className="text-slate-900">
                                        {pg.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Amount (₹)</label>
                            <input
                                type="number"
                                {...editForm.register('amount', { required: 'Amount is required', min: 0 })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Date</label>
                            <input
                                type="date"
                                {...editForm.register('date', { required: true })}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none dark-date-picker"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-1">Description</label>
                            <textarea
                                {...editForm.register('description')}
                                className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-400 focus:outline-none h-20 resize-none"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={updateLoading}
                            className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg flex items-center justify-center gap-2"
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
                                'Update Expense'
                            )}
                        </button>
                    </form>
                </Modal>
            </div>
        </ProtectedRoute>
    );
}
