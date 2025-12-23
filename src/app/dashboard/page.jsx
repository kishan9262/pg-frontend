'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardStats } from '@/store/slices/pgSlice';
import ProtectedRoute from '@/components/ProtectedRoute';
import Header from '@/components/Header';
import { useTheme } from '@/components/ThemeProvider';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function DashboardPage() {
    const dispatch = useDispatch();
    const { dashboardStats, loading } = useSelector((state) => state.pg);
    const { theme } = useTheme();

    useEffect(() => {
        dispatch(fetchDashboardStats());
    }, [dispatch]);

    // Prepare chart data
    const monthlyData = dashboardStats
        ? [
              {
                  name: 'This Month',
                  Revenue: dashboardStats.monthlyRevenue,
                  Expenses: dashboardStats.monthlyExpenses,
                  Profit: dashboardStats.monthlyProfit,
              },
          ]
        : [];

    const yearlyData = dashboardStats
        ? [
              {
                  name: 'This Year',
                  Revenue: dashboardStats.yearlyRevenue,
                  Expenses: dashboardStats.yearlyExpenses,
                  Profit: dashboardStats.yearlyProfit,
              },
          ]
        : [];

    if (loading || !dashboardStats) {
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

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
                <Header />

                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Page Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Dashboard</h1>
                        <p className="text-slate-500 dark:text-white/60">Overview of your PG management system</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
                        <div className="glass-effect rounded-xl p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-500 dark:text-white/60 text-sm mb-1">Total PGs</p>
                                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{dashboardStats.totalPGs}</p>
                                </div>
                                <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="glass-effect rounded-xl p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-500 dark:text-white/60 text-sm mb-1">Total Beds</p>
                                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{dashboardStats.totalBeds}</p>
                                    <p className="text-xs text-green-500 dark:text-green-400 mt-1">
                                        {dashboardStats.occupiedBeds} occupied
                                    </p>
                                </div>
                                <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M3 21h18M3 7v1a3 3 0 003 3h12a3 3 0 003-3V7m-3 6h-9m9-6V5a2 2 0 00-2-2H6a2 2 0 00-2 2v2"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Monthly Revenue */}
                        <div className="glass-effect rounded-xl p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-500 dark:text-white/60 text-sm mb-1">Monthly Revenue</p>
                                    <p className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                                        ₹{dashboardStats.monthlyRevenue.toLocaleString()}
                                    </p>
                                    <p className="text-xs text-purple-500 dark:text-purple-400 mt-1">
                                        Net: ₹{dashboardStats.monthlyProfit.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Monthly Expenses */}
                        <div className="glass-effect rounded-xl p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-slate-500 dark:text-white/60 text-sm mb-1">Monthly Expenses</p>
                                    <p className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                                        ₹{dashboardStats.monthlyExpenses.toLocaleString()}
                                    </p>
                                    <p className="text-xs text-red-500 dark:text-red-400 mt-1">
                                        Yearly: ₹{dashboardStats.yearlyExpenses.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        {/* Monthly Overview */}
                        <div className="glass-effect rounded-xl p-6">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Monthly Overview</h2>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={monthlyData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#ffffff20' : '#00000010'} />
                                    <XAxis dataKey="name" stroke={theme === 'dark' ? '#ffffff60' : '#64748b'} />
                                    <YAxis stroke={theme === 'dark' ? '#ffffff60' : '#64748b'} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: theme === 'dark' ? '#1e1b4b' : '#ffffff',
                                            borderColor: theme === 'dark' ? '#ffffff20' : '#e2e8f0',
                                            borderRadius: '8px',
                                            color: theme === 'dark' ? '#fff' : '#0f172a',
                                        }}
                                    />
                                    <Legend />
                                    <Bar dataKey="Revenue" fill="#8b5cf6" />
                                    <Bar dataKey="Expenses" fill="#ef4444" />
                                    <Bar dataKey="Profit" fill="#10b981" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Yearly Overview */}
                        <div className="glass-effect rounded-xl p-6">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Yearly Overview</h2>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={yearlyData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#ffffff20' : '#00000010'} />
                                    <XAxis dataKey="name" stroke={theme === 'dark' ? '#ffffff60' : '#64748b'} />
                                    <YAxis stroke={theme === 'dark' ? '#ffffff60' : '#64748b'} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: theme === 'dark' ? '#1e1b4b' : '#ffffff',
                                            borderColor: theme === 'dark' ? '#ffffff20' : '#e2e8f0',
                                            borderRadius: '8px',
                                            color: theme === 'dark' ? '#fff' : '#0f172a',
                                        }}
                                    />
                                    <Legend />
                                    <Line type="monotone" dataKey="Revenue" stroke="#8b5cf6" strokeWidth={2} />
                                    <Line type="monotone" dataKey="Expenses" stroke="#ef4444" strokeWidth={2} />
                                    <Line type="monotone" dataKey="Profit" stroke="#10b981" strokeWidth={2} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Occupancy Rate */}
                    <div className="glass-effect rounded-xl p-6">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Bed Occupancy</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="text-center">
                                <p className="text-slate-500 dark:text-white/60 text-sm mb-2">Occupied</p>
                                <p className="text-4xl font-bold text-green-500 dark:text-green-400">{dashboardStats.occupiedBeds}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-slate-500 dark:text-white/60 text-sm mb-2">Vacant</p>
                                <p className="text-4xl font-bold text-yellow-500 dark:text-yellow-400">{dashboardStats.vacantBeds}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-slate-500 dark:text-white/60 text-sm mb-2">Occupancy Rate</p>
                                <p className="text-4xl font-bold text-purple-400">
                                    {dashboardStats.totalBeds > 0
                                        ? Math.round((dashboardStats.occupiedBeds / dashboardStats.totalBeds) * 100)
                                        : 0}
                                    %
                                </p>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-6">
                            <div className="w-full bg-slate-200 dark:bg-white/10 rounded-full h-4 overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-500"
                                    style={{
                                        width:
                                            dashboardStats.totalBeds > 0
                                                ? `${(dashboardStats.occupiedBeds / dashboardStats.totalBeds) * 100}%`
                                                : '0%',
                                    }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}
