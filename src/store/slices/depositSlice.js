import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/lib/api';

// Async thunks
export const fetchDeposits = createAsyncThunk('deposit/fetchDeposits', async (filters = {}, { rejectWithValue }) => {
    try {
        const params = new URLSearchParams(filters).toString();
        const url = params ? `/deposit?${params}` : '/deposit';
        const response = await api.get(url);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const fetchDepositStats = createAsyncThunk('deposit/fetchDepositStats', async (filters = {}, { rejectWithValue }) => {
    try {
        const params = new URLSearchParams(filters).toString();
        const url = params ? `/deposit/stats?${params}` : '/deposit/stats';
        const response = await api.get(url);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const createDeposit = createAsyncThunk('deposit/createDeposit', async (depositData, { rejectWithValue }) => {
    try {
        const response = await api.post('/deposit', depositData);
        return response.data.data;
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const updateDeposit = createAsyncThunk('deposit/updateDeposit', async ({ tenantId, data }, { rejectWithValue }) => {
    try {
        await api.put(`/deposit/tenant/${tenantId}`, data);
        return { tenantId, data };
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const addPayment = createAsyncThunk('deposit/addPayment', async (paymentData, { rejectWithValue }) => {
    try {
        const response = await api.post('/deposit/payment', paymentData);
        return response.data.data;
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const fetchPaymentHistory = createAsyncThunk('deposit/fetchPaymentHistory', async (tenantId, { rejectWithValue }) => {
    try {
        const response = await api.get(`/deposit/payment/${tenantId}`);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const fetchTenantSummary = createAsyncThunk('deposit/fetchTenantSummary', async (tenantId, { rejectWithValue }) => {
    try {
        const response = await api.get(`/deposit/summary/${tenantId}`);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const deleteDeposit = createAsyncThunk('deposit/deleteDeposit', async (tenantId, { rejectWithValue }) => {
    try {
        await api.delete(`/deposit/tenant/${tenantId}`);
        return tenantId;
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

// Initial state
const initialState = {
    deposits: [],
    depositStats: null,
    payments: [],
    tenantSummary: null,
    loading: false,
    createLoading: false,
    updateLoading: false,
    paymentLoading: false,
    statsLoading: false,
    deleteLoading: false,
    error: null,
};

// Slice
const depositSlice = createSlice({
    name: 'deposit',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearTenantSummary: (state) => {
            state.tenantSummary = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Deposits
            .addCase(fetchDeposits.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchDeposits.fulfilled, (state, action) => {
                state.loading = false;
                state.deposits = action.payload;
            })
            .addCase(fetchDeposits.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Fetch Deposit Stats
            .addCase(fetchDepositStats.pending, (state) => {
                state.statsLoading = true;
                state.error = null;
            })
            .addCase(fetchDepositStats.fulfilled, (state, action) => {
                state.statsLoading = false;
                state.depositStats = action.payload;
            })
            .addCase(fetchDepositStats.rejected, (state, action) => {
                state.statsLoading = false;
                state.error = action.payload;
            })
            // Create Deposit
            .addCase(createDeposit.pending, (state) => {
                state.createLoading = true;
                state.error = null;
            })
            .addCase(createDeposit.fulfilled, (state, action) => {
                state.createLoading = false;
                state.deposits.unshift(action.payload);
            })
            .addCase(createDeposit.rejected, (state, action) => {
                state.createLoading = false;
                state.error = action.payload;
            })
            // Update Deposit
            .addCase(updateDeposit.pending, (state) => {
                state.updateLoading = true;
                state.error = null;
            })
            .addCase(updateDeposit.fulfilled, (state, action) => {
                state.updateLoading = false;
                const index = state.deposits.findIndex((d) => d.tenant_id === action.payload.tenantId);
                if (index !== -1) {
                    state.deposits[index] = { ...state.deposits[index], ...action.payload.data };
                }
            })
            .addCase(updateDeposit.rejected, (state, action) => {
                state.updateLoading = false;
                state.error = action.payload;
            })
            // Add Payment
            .addCase(addPayment.pending, (state) => {
                state.paymentLoading = true;
                state.error = null;
            })
            .addCase(addPayment.fulfilled, (state, action) => {
                state.paymentLoading = false;
                state.payments.unshift(action.payload);
            })
            .addCase(addPayment.rejected, (state, action) => {
                state.paymentLoading = false;
                state.error = action.payload;
            })
            // Fetch Payment History
            .addCase(fetchPaymentHistory.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPaymentHistory.fulfilled, (state, action) => {
                state.loading = false;
                state.payments = action.payload;
            })
            .addCase(fetchPaymentHistory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Fetch Tenant Summary
            .addCase(fetchTenantSummary.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTenantSummary.fulfilled, (state, action) => {
                state.loading = false;
                state.tenantSummary = action.payload;
            })
            .addCase(fetchTenantSummary.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Delete Deposit
            .addCase(deleteDeposit.pending, (state) => {
                state.deleteLoading = true;
                state.error = null;
            })
            .addCase(deleteDeposit.fulfilled, (state, action) => {
                state.deleteLoading = false;
                state.deposits = state.deposits.filter((d) => d.tenant_id != action.payload);
            })
            .addCase(deleteDeposit.rejected, (state, action) => {
                state.deleteLoading = false;
                state.error = action.payload;
            });
    },
});

export const { clearError, clearTenantSummary } = depositSlice.actions;
export default depositSlice.reducer;
