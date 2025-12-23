import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes

/**
 * Custom hook to handle auto-logout on inactivity
 * Monitors user activity and logs out after specified timeout
 */
export function useInactivityLogout() {
    const { isAuthenticated, updateActivity, checkSession, logout } = useAuthStore();

    useEffect(() => {
        if (!isAuthenticated) return;

        // Activity event listeners
        const handleActivity = () => {
            updateActivity();
        };

        // Events that count as user activity
        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];

        // Add event listeners
        events.forEach((event) => {
            document.addEventListener(event, handleActivity);
        });

        // Check session validity periodically
        const intervalId = setInterval(() => {
            const isValid = checkSession();
            if (!isValid) {
                logout();
            }
        }, 60000); // Check every minute

        // Cleanup
        return () => {
            events.forEach((event) => {
                document.removeEventListener(event, handleActivity);
            });
            clearInterval(intervalId);
        };
    }, [isAuthenticated, updateActivity, checkSession, logout]);
}
