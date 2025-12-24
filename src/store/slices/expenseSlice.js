import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/lib/api';

// Async thunks
export const fetchExpenses = createAsyncThunk('expense/fetchExpenses', async (filters = {}, { rejectWithValue }) => {
    try {
        const params = new URLSearchParams(filters).toString();
        const url = params ? `/expense?${params}` : '/expense';
        const response = await api.get(url);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const createExpense = createAsyncThunk('expense/createExpense', async (expenseData, { rejectWithValue }) => {
    try {
        const response = await api.post('/expense', expenseData);
        return response.data.data;
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const updateExpense = createAsyncThunk('expense/updateExpense', async ({ id, data }, { rejectWithValue }) => {
    try {
        await api.put(`/expense/${id}`, data);
        return { id, data };
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const deleteExpense = createAsyncThunk('expense/deleteExpense', async (id, { rejectWithValue }) => {
    try {
        await api.delete(`/expense/${id}`);
        return id;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const fetchMonthlyBreakdown = createAsyncThunk('expense/fetchMonthlyBreakdown', async (year, { rejectWithValue }) => {
    try {
        const response = await api.get(`/expense/monthly/${year}`);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

// Initial state
const initialState = {
    expenses: [],
    monthlyBreakdown: [],
    loading: false,
    createLoading: false,
    updateLoading: false,
    deleteLoading: false,
    error: null,
};

// Slice
const expenseSlice = createSlice({
    name: 'expense',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Expenses
            .addCase(fetchExpenses.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchExpenses.fulfilled, (state, action) => {
                state.loading = false;
                state.expenses = action.payload;
            })
            .addCase(fetchExpenses.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create Expense
            .addCase(createExpense.pending, (state) => {
                state.createLoading = true;
                state.error = null;
            })
            .addCase(createExpense.fulfilled, (state, action) => {
                state.createLoading = false;
                state.expenses.unshift(action.payload);
            })
            .addCase(createExpense.rejected, (state, action) => {
                state.createLoading = false;
                state.error = action.payload;
            })
            // Update Expense
            .addCase(updateExpense.pending, (state) => {
                state.updateLoading = true;
                state.error = null;
            })
            .addCase(updateExpense.fulfilled, (state, action) => {
                state.updateLoading = false;
                const index = state.expenses.findIndex((e) => e.id === action.payload.id);
                if (index !== -1) {
                    state.expenses[index] = { ...state.expenses[index], ...action.payload.data };
                }
            })
            .addCase(updateExpense.rejected, (state, action) => {
                state.updateLoading = false;
                state.error = action.payload;
            })
            // Delete Expense
            .addCase(deleteExpense.pending, (state) => {
                state.deleteLoading = true;
            })
            .addCase(deleteExpense.fulfilled, (state, action) => {
                state.deleteLoading = false;
                state.expenses = state.expenses.filter((e) => e.id !== action.payload);
            })
            .addCase(deleteExpense.rejected, (state, action) => {
                state.deleteLoading = false;
                state.error = action.payload;
            })
            // Fetch Monthly Breakdown
            .addCase(fetchMonthlyBreakdown.fulfilled, (state, action) => {
                state.monthlyBreakdown = action.payload;
            });
    },
});

export const { clearError } = expenseSlice.actions;
export default expenseSlice.reducer;
