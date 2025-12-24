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
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const updateTenant = createAsyncThunk('tenant/updateTenant', async ({ id, data }, { rejectWithValue }) => {
    try {
        await api.put(`/tenant/${id}`, data);
        return { id, data };
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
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
    createLoading: false,
    updateLoading: false,
    deleteLoading: false,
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
                state.createLoading = true;
                state.error = null;
            })
            .addCase(createTenant.fulfilled, (state, action) => {
                state.createLoading = false;
                state.tenants.unshift(action.payload);
            })
            .addCase(createTenant.rejected, (state, action) => {
                state.createLoading = false;
                state.error = action.payload;
            })
            // Update Tenant
            .addCase(updateTenant.pending, (state) => {
                state.updateLoading = true;
                state.error = null;
            })
            .addCase(updateTenant.fulfilled, (state, action) => {
                state.updateLoading = false;
                const index = state.tenants.findIndex((t) => t.id === action.payload.id);
                if (index !== -1) {
                    state.tenants[index] = { ...state.tenants[index], ...action.payload.data };
                }
            })
            .addCase(updateTenant.rejected, (state, action) => {
                state.updateLoading = false;
                state.error = action.payload;
            })
            // Delete Tenant
            .addCase(deleteTenant.pending, (state) => {
                state.deleteLoading = true;
            })
            .addCase(deleteTenant.fulfilled, (state, action) => {
                state.deleteLoading = false;
                state.tenants = state.tenants.filter((t) => t.id !== action.payload);
            })
            .addCase(deleteTenant.rejected, (state, action) => {
                state.deleteLoading = false;
                state.error = action.payload;
            });
    },
});

export const { clearError } = tenantSlice.actions;
export default tenantSlice.reducer;
