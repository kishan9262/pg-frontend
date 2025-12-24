'use client';

/**
 * Deposit Filters Component
 * @param {object} filters - Current filter values
 * @param {function} onFilterChange - Callback when filters change
 * @param {array} pgs - List of PGs for dropdown
 */
export default function DepositFilters({ filters, onFilterChange, pgs = [] }) {
    const handleChange = (key, value) => {
        onFilterChange({ ...filters, [key]: value });
    };

    const handleClear = () => {
        onFilterChange({
            search: '',
            pg_id: '',
            status: 'all',
        });
    };

    const hasActiveFilters = filters.search || filters.pg_id || filters.status !== 'all';

    return (
        <div className="glass-effect rounded-xl p-4 border border-slate-200 dark:border-white/10 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search by Tenant Name */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-2">Search Tenant</label>
                    <input
                        type="text"
                        placeholder="Search by name..."
                        value={filters.search || ''}
                        onChange={(e) => handleChange('search', e.target.value)}
                        className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/40 focus:ring-2 focus:ring-green-400 focus:outline-none text-sm"
                    />
                </div>

                {/* PG Filter */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-2">PG</label>
                    <select
                        value={filters.pg_id || ''}
                        onChange={(e) => handleChange('pg_id', e.target.value)}
                        className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-green-400 focus:outline-none text-sm"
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
                </div>

                {/* Status Filter */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-white/80 mb-2">Status</label>
                    <select
                        value={filters.status || 'all'}
                        onChange={(e) => handleChange('status', e.target.value)}
                        className="w-full px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-green-400 focus:outline-none text-sm"
                    >
                        <option value="all" className="text-slate-900">
                            All Status
                        </option>
                        <option value="paid" className="text-slate-900">
                            Fully Paid
                        </option>
                        <option value="pending" className="text-slate-900">
                            Pending
                        </option>
                        <option value="partial" className="text-slate-900">
                            Partially Paid
                        </option>
                    </select>
                </div>
            </div>

            {/* Clear Filters Button */}
            {hasActiveFilters && (
                <div className="mt-4 flex justify-end">
                    <button
                        onClick={handleClear}
                        className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-white/60 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 rounded-lg transition-colors"
                    >
                        Clear Filters
                    </button>
                </div>
            )}
        </div>
    );
}
