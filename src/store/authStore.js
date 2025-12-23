import { create } from 'zustand';
import { verifyPassword, hashPassword } from '@/lib/crypto';

const STORAGE_KEY = 'pg-auth-session';
const PASSWORD_KEY = 'pg-password-hash';
const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes

/**
 * Check if password is set
 */
function hasPasswordSet() {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem(PASSWORD_KEY);
}

/**
 * Get stored password hash
 */
function getPasswordHash() {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(PASSWORD_KEY);
}

/**
 * Simplified Auth Store
 */
export const useAuthStore = create((set, get) => ({
    isAuthenticated: false,
    lastActivity: Date.now(),
    isLoading: true,

    /**
     * Initialize auth state from localStorage
     */
    initialize: () => {
        if (typeof window === 'undefined') return;

        try {
            const session = localStorage.getItem(STORAGE_KEY);
            if (session) {
                const { isAuthenticated, lastActivity } = JSON.parse(session);
                const timeSinceActivity = Date.now() - lastActivity;

                if (isAuthenticated && timeSinceActivity < INACTIVITY_TIMEOUT) {
                    set({ isAuthenticated: true, lastActivity: Date.now(), isLoading: false });
                    return;
                }
            }
        } catch (error) {
            console.error('Failed to load session:', error);
        }

        set({ isAuthenticated: false, isLoading: false });
    },

    /**
     * Check if password exists
     */
    hasPassword: () => {
        return hasPasswordSet();
    },

    /**
     * Set password (for first-time setup or password change)
     */
    setPassword: (password) => {
        try {
            const hash = hashPassword(password);
            localStorage.setItem(PASSWORD_KEY, hash);

            // Auto-login after setting password
            const session = {
                isAuthenticated: true,
                lastActivity: Date.now(),
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
            set({ isAuthenticated: true, lastActivity: Date.now() });

            return { success: true };
        } catch (error) {
            return { success: false, error: 'Failed to set password' };
        }
    },

    /**
     * Login with password
     */
    login: (password) => {
        const storedHash = getPasswordHash();

        if (!storedHash) {
            return { success: false, error: 'No password set' };
        }

        const isValid = verifyPassword(password, storedHash);

        if (isValid) {
            const session = {
                isAuthenticated: true,
                lastActivity: Date.now(),
            };

            localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
            set({ isAuthenticated: true, lastActivity: Date.now() });
            return { success: true };
        }

        return { success: false, error: 'Invalid password' };
    },

    /**
     * Logout and clear session
     */
    logout: () => {
        localStorage.removeItem(STORAGE_KEY);
        set({ isAuthenticated: false, lastActivity: Date.now() });
    },

    /**
     * Reset all data (for forgot password)
     */
    resetAll: () => {
        localStorage.clear();
        set({ isAuthenticated: false, lastActivity: Date.now() });
    },

    /**
     * Update last activity timestamp
     */
    updateActivity: () => {
        const { isAuthenticated } = get();

        if (!isAuthenticated) return;

        const now = Date.now();
        set({ lastActivity: now });

        try {
            const session = {
                isAuthenticated: true,
                lastActivity: now,
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        } catch (error) {
            console.error('Failed to update activity:', error);
        }
    },

    /**
     * Check if session is still valid
     */
    checkSession: () => {
        const { isAuthenticated, lastActivity } = get();

        if (!isAuthenticated) return false;

        const timeSinceActivity = Date.now() - lastActivity;

        if (timeSinceActivity >= INACTIVITY_TIMEOUT) {
            get().logout();
            return false;
        }

        return true;
    },
}));
