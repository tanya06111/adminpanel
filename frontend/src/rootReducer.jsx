import { combineReducers } from '@reduxjs/toolkit' ;

import authSlice from './features/authSlice'
import courseSlice from './features/courseSlice'


const rootReducer = combineReducers({
auth : authSlice,
courses: courseSlice
});

export default rootReducer;