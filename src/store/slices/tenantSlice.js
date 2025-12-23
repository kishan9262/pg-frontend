import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/lib/api';

// Async thunks
export const fetchTenants = createAsyncThunk('tenant/fetchTenants', async (filters = {}, { rejectWithValue }) => {
    try {
        const params = new URLSearchParams(filters).toString();
        const url = params ? `/tenant?${params}` : '/tenant';
        const response = await api.get(url);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const createTenant = createAsyncThunk('tenant/createTenant', async (tenantData, { rejectWithValue }) => {
    try {
        const response = await api.post('/tenant', tenantData);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const updateTenant = createAsyncThunk('tenant/updateTenant', async ({ id, data }, { rejectWithValue }) => {
    try {
        await api.put(`/tenant/${id}`, data);
        return { id, data };
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const deleteTenant = createAsyncThunk('tenant/deleteTenant', async (id, { rejectWithValue }) => {
    try {
        await api.delete(`/tenant/${id}`);
        return id;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

// Initial state
const initialState = {
    tenants: [],
    loading: false,
    error: null,
};

// Slice
const tenantSlice = createSlice({
    name: 'tenant',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Tenants
            .addCase(fetchTenants.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTenants.fulfilled, (state, action) => {
                state.loading = false;
                state.tenants = action.payload;
            })
            .addCase(fetchTenants.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create Tenant
            .addCase(createTenant.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createTenant.fulfilled, (state, action) => {
                state.loading = false;
                state.tenants.unshift(action.payload);
            })
            .addCase(createTenant.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Update Tenant
            .addCase(updateTenant.fulfilled, (state, action) => {
                const index = state.tenants.findIndex((t) => t.id === action.payload.id);
                if (index !== -1) {
                    state.tenants[index] = { ...state.tenants[index], ...action.payload.data };
                }
            })
            // Delete Tenant
            .addCase(deleteTenant.fulfilled, (state, action) => {
                state.tenants = state.tenants.filter((t) => t.id !== action.payload);
            });
    },
});

export const { clearError } = tenantSlice.actions;
export default tenantSlice.reducer;
