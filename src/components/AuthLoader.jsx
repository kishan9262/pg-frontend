'use client';

import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';
import { loadUser, stopLoading } from '@/store/slices/authSlice';

export default function AuthLoader({ children }) {
    const dispatch = useDispatch();
    const pathname = usePathname();
    const loaded = useRef(false);

    useEffect(() => {
        if (!loaded.current) {
            if (pathname === '/login') {
                dispatch(stopLoading());
            } else {
                dispatch(loadUser());
            }
            loaded.current = true;
        }
    }, [dispatch, pathname]);

    return children;
}
