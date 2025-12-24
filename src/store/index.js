import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import pgReducer from './slices/pgSlice';
import roomReducer from './slices/roomSlice';
import tenantReducer from './slices/tenantSlice';
import expenseReducer from './slices/expenseSlice';
import depositReducer from './slices/depositSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        pg: pgReducer,
        room: roomReducer,
        tenant: tenantReducer,
        expense: expenseReducer,
        deposit: depositReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});

export default store;
