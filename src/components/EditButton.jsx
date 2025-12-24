/**
 * Reusable Edit Button Component
 * @param {Object} props
 * @param {Function} props.onClick - Click handler
 * @param {string} props.className - Additional classes (optional)
 */
export default function EditButton({ onClick, className = '' }) {
    return (
        <button
            onClick={onClick}
            className={`p-2 text-slate-500 dark:text-white/40 hover:text-blue-500 dark:hover:text-blue-400 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 ${className}`}
            aria-label="Edit"
            title="Edit"
        >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
            </svg>
        </button>
    );
}
