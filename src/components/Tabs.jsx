'use client';

/**
 * Reusable Tabs Component
 * @param {Array} tabs - Array of tab objects with { id, label, icon }
 * @param {string} activeTab - Currently active tab id
 * @param {function} onTabChange - Callback when tab changes
 */
export default function Tabs({ tabs, activeTab, onTabChange }) {
    return (
        <div className="border-b border-slate-200 dark:border-white/10">
            <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={`
                                group inline-flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-all whitespace-nowrap
                                ${
                                    isActive
                                        ? 'border-green-500 text-green-600 dark:text-green-400'
                                        : 'border-transparent text-slate-500 dark:text-white/60 hover:text-slate-700 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/20'
                                }
                            `}
                        >
                            {tab.icon && (
                                <span
                                    className={`
                                    transition-colors
                                    ${
                                        isActive
                                            ? 'text-green-500 dark:text-green-400'
                                            : 'text-slate-400 dark:text-white/40 group-hover:text-slate-500 dark:group-hover:text-white/60'
                                    }
                                `}
                                >
                                    {tab.icon}
                                </span>
                            )}
                            {tab.label}
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
