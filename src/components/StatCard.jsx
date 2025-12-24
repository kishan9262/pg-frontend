'use client';

/**
 * Reusable StatCard Component for displaying metrics
 * @param {string} title - Card title
 * @param {string|number} value - Main value to display
 * @param {ReactNode} icon - Optional icon
 * @param {string} color - Color theme (green, blue, purple, orange, red)
 * @param {string} subtitle - Optional subtitle text
 */
export default function StatCard({ title, value, icon, color = 'green', subtitle }) {
    const colorClasses = {
        green: 'from-green-500 to-emerald-500',
        blue: 'from-blue-500 to-cyan-500',
        purple: 'from-purple-500 to-pink-500',
        orange: 'from-orange-500 to-amber-500',
        red: 'from-red-500 to-rose-500',
        slate: 'from-slate-500 to-slate-600',
    };

    const iconColorClasses = {
        green: 'text-green-400',
        blue: 'text-blue-400',
        purple: 'text-purple-400',
        orange: 'text-orange-400',
        red: 'text-red-400',
        slate: 'text-slate-400',
    };

    return (
        <div className="glass-effect rounded-xl p-6 border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none hover:shadow-md dark:hover:border-white/20 transition-all">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-slate-500 dark:text-white/60 mb-1">{title}</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white mb-1">{value}</p>
                    {subtitle && <p className="text-xs text-slate-400 dark:text-white/40">{subtitle}</p>}
                </div>
                {icon && (
                    <div className={`flex-shrink-0 p-3 rounded-lg bg-gradient-to-br ${colorClasses[color]} bg-opacity-10`}>
                        <div className={iconColorClasses[color]}>{icon}</div>
                    </div>
                )}
            </div>
        </div>
    );
}
