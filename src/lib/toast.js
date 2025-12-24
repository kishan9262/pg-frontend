import toast from 'react-hot-toast';

/**
 * Base toast styles – compact & professional
 */
const baseStyle = {
    backgroundColor: '#0f172a', // slate-900 (solid)
    color: '#f8fafc',
    border: '1px solid #334155',
    padding: '10px 14px',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: 500,
    lineHeight: '1.4',
    boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
    maxWidth: '320px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
};

/**
 * Common options
 */
const defaultOptions = {
    duration: 1200, // 👈 fast & smooth (no irritation)
    position: 'top-right',
    style: baseStyle,
};

/**
 * Success toast
 */
export const showSuccess = (message) =>
    toast.success(message, {
        ...defaultOptions,
        style: {
            ...baseStyle,
            border: '1px solid #22c55e',
        },
        iconTheme: {
            primary: '#22c55e',
            secondary: '#022c22',
        },
    });

/**
 * Error toast
 */
export const showError = (message) =>
    toast.error(message, {
        ...defaultOptions,
        duration: 1600, // errors need slightly more time
        style: {
            ...baseStyle,
            border: '1px solid #ef4444',
        },
        iconTheme: {
            primary: '#ef4444',
            secondary: '#450a0a',
        },
    });

/**
 * Warning toast
 */
export const showWarning = (message) =>
    toast(message, {
        ...defaultOptions,
        icon: '⚠️',
        style: {
            ...baseStyle,
            border: '1px solid #f59e0b',
        },
    });

/**
 * Info toast
 */
export const showInfo = (message) =>
    toast(message, {
        ...defaultOptions,
        icon: 'ℹ️',
        style: {
            ...baseStyle,
            border: '1px solid #38bdf8',
        },
    });

/**
 * Loading toast
 */
export const showLoading = (message) =>
    toast.loading(message, {
        ...defaultOptions,
        duration: Infinity,
    });

/**
 * Dismiss helpers
 */
export const dismissToast = (toastId) => toast.dismiss(toastId);
export const dismissAll = () => toast.dismiss();

export default toast;
