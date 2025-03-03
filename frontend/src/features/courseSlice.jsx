
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
    courses: [],
    loading: false,
    error: null,
};

// Async actions
export const fetchCourses = createAsyncThunk('courses/fetchCourses', async (token) => {
    const response = await axios.get('http://localhost:5000/courses', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data;
});

export const addCourse = createAsyncThunk('courses/addCourse', async ({ course, token }) => {
    const response = await axios.post('http://localhost:5000/courses', course, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data.course; 
 });

export const updateCourse = createAsyncThunk('courses/updateCourse', async ({ id, course, token }) => {
    const response = await axios.put(`http://localhost:5000/courses/${id}`, course, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return response.data.course;
});

export const deleteCourse = createAsyncThunk('courses/deleteCourse', async ({ id, token }) => {
    await axios.delete(`http://localhost:5000/courses/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return id;
});

// Create slice
const courseSlice = createSlice({
    name: 'courses',
    initialState,
    reducers: {
        logout: (state) => {
            // Reset the courses state on logout
            state.courses = [];
            state.loading = false;
            state.error = null;
        },
    
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCourses.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchCourses.fulfilled, (state, action) => {
                state.loading = false;
                state.courses = action.payload;
            })
            .addCase(fetchCourses.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(addCourse.pending, (state) => {
                state.loading = true;
            })
            .addCase(addCourse.fulfilled, (state, action) => {
                state.loading = false;
                state.courses.push(action.payload);
            })
            .addCase(addCourse.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(updateCourse.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateCourse.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.courses.findIndex(course => course._id === action.payload._id);
                if (index !== -1) {
                    state.courses[index] = action.payload;
                }
            })
            .addCase(updateCourse.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(deleteCourse.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteCourse.fulfilled, (state, action) => {
                state.loading = false;
                state.courses = state.courses.filter(course => course._id !== action.payload);
            })
            .addCase(deleteCourse.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            });
    },
});
export const { logout } = courseSlice.actions;
export default courseSlice.reducer;