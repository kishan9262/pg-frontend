'use client';

import { Provider } from 'react-redux';
import store from './index';
import AuthLoader from '@/components/AuthLoader';

export function StoreProvider({ children }) {
    return (
        <Provider store={store}>
            <AuthLoader>{children}</AuthLoader>
        </Provider>
    );
}
