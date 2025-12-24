import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/lib/api';

// Async thunks
export const fetchPGs = createAsyncThunk('pg/fetchPGs', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get('/pg');
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const createPG = createAsyncThunk('pg/createPG', async (pgData, { rejectWithValue }) => {
    try {
        const response = await api.post('/pg', pgData);
        return response.data.data;
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const updatePG = createAsyncThunk('pg/updatePG', async ({ id, data }, { rejectWithValue }) => {
    try {
        await api.put(`/pg/${id}`, data);
        return { id, data };
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const deletePG = createAsyncThunk('pg/deletePG', async (id, { rejectWithValue }) => {
    try {
        await api.delete(`/pg/${id}`);
        return id;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const fetchPGHierarchy = createAsyncThunk('pg/fetchPGHierarchy', async (id, { rejectWithValue }) => {
    try {
        const response = await api.get(`/pg/${id}/hierarchy`);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const fetchDashboardStats = createAsyncThunk('pg/fetchDashboardStats', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get('/pg/dashboard/stats');
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

// Initial state
const initialState = {
    pgs: [],
    pgHierarchy: null,
    dashboardStats: null,
    loading: false,
    createLoading: false,
    updateLoading: false,
    deleteLoading: false,
    error: null,
};

// Slice
const pgSlice = createSlice({
    name: 'pg',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch PGs
            .addCase(fetchPGs.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPGs.fulfilled, (state, action) => {
                state.loading = false;
                state.pgs = action.payload;
            })
            .addCase(fetchPGs.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create PG
            .addCase(createPG.pending, (state) => {
                state.createLoading = true;
                state.error = null;
            })
            .addCase(createPG.fulfilled, (state, action) => {
                state.createLoading = false;
                state.pgs.unshift(action.payload);
            })
            .addCase(createPG.rejected, (state, action) => {
                state.createLoading = false;
                state.error = action.payload;
            })
            // Update PG
            .addCase(updatePG.pending, (state) => {
                state.updateLoading = true;
                state.error = null;
            })
            .addCase(updatePG.fulfilled, (state, action) => {
                state.updateLoading = false;
                const index = state.pgs.findIndex((pg) => pg.id === action.payload.id);
                if (index !== -1) {
                    state.pgs[index] = { ...state.pgs[index], ...action.payload.data };
                }
            })
            .addCase(updatePG.rejected, (state, action) => {
                state.updateLoading = false;
                state.error = action.payload;
            })
            // Delete PG
            .addCase(deletePG.pending, (state) => {
                state.deleteLoading = true;
            })
            .addCase(deletePG.fulfilled, (state, action) => {
                state.deleteLoading = false;
                state.pgs = state.pgs.filter((pg) => pg.id !== action.payload);
            })
            .addCase(deletePG.rejected, (state, action) => {
                state.deleteLoading = false;
                state.error = action.payload;
            })
            // Fetch PG Hierarchy
            .addCase(fetchPGHierarchy.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPGHierarchy.fulfilled, (state, action) => {
                state.loading = false;
                state.pgHierarchy = action.payload;
            })
            .addCase(fetchPGHierarchy.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Fetch Dashboard Stats
            .addCase(fetchDashboardStats.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchDashboardStats.fulfilled, (state, action) => {
                state.loading = false;
                state.dashboardStats = action.payload;
            })
            .addCase(fetchDashboardStats.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearError } = pgSlice.actions;
export default pgSlice.reducer;
