import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/lib/api';

// Async thunks for rooms
export const fetchRooms = createAsyncThunk('room/fetchRooms', async (pgId, { rejectWithValue }) => {
    try {
        const url = pgId ? `/room?pg_id=${pgId}` : '/room';
        const response = await api.get(url);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const createRoom = createAsyncThunk('room/createRoom', async (roomData, { rejectWithValue }) => {
    try {
        const response = await api.post('/room', roomData);
        return response.data.data;
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const updateRoom = createAsyncThunk('room/updateRoom', async ({ id, data }, { rejectWithValue }) => {
    try {
        await api.put(`/room/${id}`, data);
        return { id, data };
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const deleteRoom = createAsyncThunk('room/deleteRoom', async (id, { rejectWithValue }) => {
    try {
        await api.delete(`/room/${id}`);
        return id;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

// Async thunks for beds
export const fetchBeds = createAsyncThunk('room/fetchBeds', async (filters = {}, { rejectWithValue }) => {
    try {
        const params = new URLSearchParams(filters).toString();
        const url = params ? `/bed?${params}` : '/bed';
        const response = await api.get(url);
        return response.data.data;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

export const createBed = createAsyncThunk('room/createBed', async (bedData, { rejectWithValue }) => {
    try {
        const response = await api.post('/bed', bedData);
        return response.data.data;
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const updateBed = createAsyncThunk('room/updateBed', async ({ id, data }, { rejectWithValue }) => {
    try {
        await api.put(`/bed/${id}`, data);
        return { id, data };
    } catch (error) {
        const errorData = {
            message: error.message,
            fieldErrors: error.response?.data?.errors || null,
        };
        return rejectWithValue(errorData);
    }
});

export const deleteBed = createAsyncThunk('room/deleteBed', async (id, { rejectWithValue }) => {
    try {
        await api.delete(`/bed/${id}`);
        return id;
    } catch (error) {
        return rejectWithValue(error.message);
    }
});

// Initial state
const initialState = {
    rooms: [],
    beds: [],
    loading: false,
    roomCreateLoading: false,
    roomUpdateLoading: false,
    roomDeleteLoading: false,
    bedCreateLoading: false,
    bedUpdateLoading: false,
    bedDeleteLoading: false,
    error: null,
};

// Slice
const roomSlice = createSlice({
    name: 'room',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Rooms
            .addCase(fetchRooms.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchRooms.fulfilled, (state, action) => {
                state.loading = false;
                state.rooms = action.payload;
            })
            .addCase(fetchRooms.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create Room
            .addCase(createRoom.pending, (state) => {
                state.roomCreateLoading = true;
            })
            .addCase(createRoom.fulfilled, (state, action) => {
                state.roomCreateLoading = false;
                state.rooms.unshift(action.payload);
            })
            .addCase(createRoom.rejected, (state, action) => {
                state.roomCreateLoading = false;
                state.error = action.payload;
            })
            // Update Room
            .addCase(updateRoom.pending, (state) => {
                state.roomUpdateLoading = true;
            })
            .addCase(updateRoom.fulfilled, (state, action) => {
                state.roomUpdateLoading = false;
                const index = state.rooms.findIndex((room) => room.id === action.payload.id);
                if (index !== -1) {
                    state.rooms[index] = { ...state.rooms[index], ...action.payload.data };
                }
            })
            .addCase(updateRoom.rejected, (state, action) => {
                state.roomUpdateLoading = false;
                state.error = action.payload;
            })
            // Delete Room
            .addCase(deleteRoom.pending, (state) => {
                state.roomDeleteLoading = true;
            })
            .addCase(deleteRoom.fulfilled, (state, action) => {
                state.roomDeleteLoading = false;
                state.rooms = state.rooms.filter((room) => room.id !== action.payload);
            })
            .addCase(deleteRoom.rejected, (state, action) => {
                state.roomDeleteLoading = false;
                state.error = action.payload;
            })
            // Fetch Beds
            .addCase(fetchBeds.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchBeds.fulfilled, (state, action) => {
                state.loading = false;
                state.beds = action.payload;
            })
            .addCase(fetchBeds.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Create Bed
            .addCase(createBed.pending, (state) => {
                state.bedCreateLoading = true;
            })
            .addCase(createBed.fulfilled, (state, action) => {
                state.bedCreateLoading = false;
                state.beds.unshift(action.payload);
            })
            .addCase(createBed.rejected, (state, action) => {
                state.bedCreateLoading = false;
                state.error = action.payload;
            })
            // Update Bed
            .addCase(updateBed.pending, (state) => {
                state.bedUpdateLoading = true;
            })
            .addCase(updateBed.fulfilled, (state, action) => {
                state.bedUpdateLoading = false;
                const index = state.beds.findIndex((bed) => bed.id === action.payload.id);
                if (index !== -1) {
                    state.beds[index] = { ...state.beds[index], ...action.payload.data };
                }
            })
            .addCase(updateBed.rejected, (state, action) => {
                state.bedUpdateLoading = false;
                state.error = action.payload;
            })
            // Delete Bed
            .addCase(deleteBed.pending, (state) => {
                state.bedDeleteLoading = true;
            })
            .addCase(deleteBed.fulfilled, (state, action) => {
                state.bedDeleteLoading = false;
                state.beds = state.beds.filter((bed) => bed.id !== action.payload);
            })
            .addCase(deleteBed.rejected, (state, action) => {
                state.bedDeleteLoading = false;
                state.error = action.payload;
            });
    },
});

export const { clearError } = roomSlice.actions;
export default roomSlice.reducer;
