import toast from 'react-hot-toast';

// Toast configuration with consistent styling for the app
const defaultOptions = {
    duration: 4000,
    position: 'top-right',
    style: {
        background: 'var(--toast-bg)',
        color: 'var(--toast-text)',
        border: '1px solid var(--toast-border)',
        padding: '16px',
        borderRadius: '8px',
    },
};

// Success toast
export const showSuccess = (message) => {
    return toast.success(message, {
        ...defaultOptions,
        iconTheme: {
            primary: '#10b981',
            secondary: '#ffffff',
        },
    });
};

// Error toast
export const showError = (message) => {
    return toast.error(message, {
        ...defaultOptions,
        iconTheme: {
            primary: '#ef4444',
            secondary: '#ffffff',
        },
    });
};

// Warning toast
export const showWarning = (message) => {
    return toast(message, {
        ...defaultOptions,
        icon: '⚠️',
    });
};

// Info toast
export const showInfo = (message) => {
    return toast(message, {
        ...defaultOptions,
        icon: 'ℹ️',
    });
};

// Loading toast
export const showLoading = (message) => {
    return toast.loading(message, defaultOptions);
};

// Dismiss a specific toast
export const dismissToast = (toastId) => {
    toast.dismiss(toastId);
};

// Dismiss all toasts
export const dismissAll = () => {
    toast.dismiss();
};

export default toast;
