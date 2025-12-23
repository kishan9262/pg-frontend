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
        return rejectWithValue(error.message);
    }
});

export const updateRoom = createAsyncThunk('room/updateRoom', async ({ id, data }, { rejectWithValue }) => {
    try {
        await api.put(`/room/${id}`, data);
        return { id, data };
    } catch (error) {
        return rejectWithValue(error.message);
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
        return rejectWithValue(error.message);
    }
});

export const updateBed = createAsyncThunk('room/updateBed', async ({ id, data }, { rejectWithValue }) => {
    try {
        await api.put(`/bed/${id}`, data);
        return { id, data };
    } catch (error) {
        return rejectWithValue(error.message);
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
            .addCase(createRoom.fulfilled, (state, action) => {
                state.rooms.unshift(action.payload);
            })
            // Update Room
            .addCase(updateRoom.fulfilled, (state, action) => {
                const index = state.rooms.findIndex((room) => room.id === action.payload.id);
                if (index !== -1) {
                    state.rooms[index] = { ...state.rooms[index], ...action.payload.data };
                }
            })
            // Delete Room
            .addCase(deleteRoom.fulfilled, (state, action) => {
                state.rooms = state.rooms.filter((room) => room.id !== action.payload);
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
            .addCase(createBed.fulfilled, (state, action) => {
                state.beds.unshift(action.payload);
            })
            // Update Bed
            .addCase(updateBed.fulfilled, (state, action) => {
                const index = state.beds.findIndex((bed) => bed.id === action.payload.id);
                if (index !== -1) {
                    state.beds[index] = { ...state.beds[index], ...action.payload.data };
                }
            })
            // Delete Bed
            .addCase(deleteBed.fulfilled, (state, action) => {
                state.beds = state.beds.filter((bed) => bed.id !== action.payload);
            });
    },
});

export const { clearError } = roomSlice.actions;
export default roomSlice.reducer;
