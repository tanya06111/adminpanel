import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Signup from './components/Signup';
import Login from './components/Login';
import Profile from './components/Profile';
import PrivateRoute from './components/PrivateRoute';
import './style.css'
import Courses from "./components/CourseManager"
import PublicRoute from './components/PublicRoute';

const App = () => {
    return (
        <Router>
            <Routes>
                <Route path="/signup" element={<PublicRoute element={<Signup />} />} /> 
                <Route path="/login" element={<PublicRoute element={<Login />} />} /> 
                <Route path="/profile" element={<PrivateRoute element={<Profile />} />} /> 
                <Route path="/" element={<PublicRoute element={<Login />} />} /> 
                <Route path="/courses"  element={<PrivateRoute element={<Courses />} />} />       
                
            </Routes>
        </Router>
    );
};

export default App;