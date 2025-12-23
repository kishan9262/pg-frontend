'use client';

import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { loadUser } from '@/store/slices/authSlice';

export default function AuthLoader({ children }) {
    const dispatch = useDispatch();
    const loaded = useRef(false);

    useEffect(() => {
        if (!loaded.current) {
            dispatch(loadUser());
            loaded.current = true;
        }
    }, [dispatch]);

    return children;
}
