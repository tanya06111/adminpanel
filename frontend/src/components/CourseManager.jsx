import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout, fetchCourses, addCourse, updateCourse, deleteCourse } from '../features/courseSlice';
import { useNavigate } from 'react-router-dom';
import { logoutAuth } from '../features/authSlice';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    Drawer,
    AppBar,
    Toolbar,
    Typography,
    List,
    ListItem,
    ListItemText,
    Divider,
    CssBaseline,
    Container,
} from '@mui/material';

const drawerWidth = 240;

const CourseManager = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { courses, loading, error } = useSelector((state) => state.courses);
    const { token } = useSelector((state) => state.auth);
    const [course, setCourse] = useState({ name: '', startDate: '', endDate: '' });
    const [editing, setEditing] = useState(false);
    const [currentCourseId, setCurrentCourseId] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        if (token) {
            dispatch(fetchCourses(token));
        }
    }, [dispatch, token]);

    const handleChange = (e) => {
        setCourse({ ...course, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editing) {
            dispatch(updateCourse({ id: currentCourseId, course, token }))
                .unwrap()
                .then(() => resetForm())
                .catch((error) => console.error('Error updating course:', error));
        } else {
            dispatch(addCourse({ course, token }))
                .unwrap()
                .then(() => resetForm())
                .catch((error) => console.error('Error adding course:', error));
        }
    };

    const resetForm = () => {
        setCourse({ name: '', startDate: '', endDate: '' });
        setEditing(false);
        setCurrentCourseId(null);
    };

    const handleEdit = (course) => {
        setCourse({
            name: course.name,
            startDate: course.startDate.split('T')[0], // Format date to YYYY-MM-DD
            endDate: course.endDate.split('T')[0], // Format date to YYYY-MM-DD
        });
        setEditing(true);
        setCurrentCourseId(course._id);
    };

    const handleDelete = (id) => {
        if (window.confirm("Are you sure you want to delete this course?")) {
            dispatch(deleteCourse({ id, token }))
                .unwrap()
                .catch((error) => console.error('Error deleting course:', error));
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userData');
        dispatch(logoutAuth());
        dispatch(logout());
        navigate('/');
    };

    const handleProfile = () => {
        navigate('/profile'); 
    };

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const drawer = (
        <div>
            <Toolbar />
            <Divider />
            <List>
                <ListItem button onClick={() => navigate('/courses')}>
                    <ListItemText primary="Courses" />
                </ListItem>
                <ListItem button onClick={handleProfile}>
                    <ListItemText primary="Profile" />
                </ListItem>
                <ListItem button onClick={handleLogout}>
                    <ListItemText primary="Logout" />
                </ListItem>
            </List>
        </div>
    );

    return (
        <Container>
            <CssBaseline />
            <AppBar position="fixed">
                <Toolbar>
                    <Typography variant="h6" noWrap>
                        Admin Panel
                    </Typography>
                    <Button color="inherit" onClick={handleProfile}>
                        Profile
                    </Button>
                    <Button color="inherit" onClick={handleLogout}>
                        Logout
                    </Button>
                </Toolbar>
            </AppBar>
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={handleDrawerToggle}
                ModalProps={{
                    keepMounted: true, // Better open performance on mobile.
                }}
            >
                {drawer}
            </Drawer>
            <main style={{ marginLeft: drawerWidth }}>
                <Toolbar />
                <h1 className="text-3xl font-bold mb-6">Course Manager</h1>
                {loading && <p className="text-gray-600">Loading...</p>}
                {error && <p className="text-red-500">{error}</p>}
                
                <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 animate-slide-in">
                    <h2 className="text-2xl font-bold text-center mb-6 bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
                        {editing ? 'Edit Course' : 'Add New Course'}
                    </h2>
                    
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="w-full">
                            <label className="block text-lg font-semibold text-gray-700 mb-3">
                                Course Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={course.name}
                                onChange={handleChange}
                                placeholder="Enter the full course name here..."
                                className="w-full px-6 py-5 text-xl font-medium border-2 border-gray-200 rounded-xl bg-white text-gray-800 transition-all duration-300 focus:outline-none focus:border-primary-500 focus:shadow-lg focus:shadow-primary-500/20 placeholder-gray-400 hover:border-gray-300"
                                required
                            />
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    name="startDate"
                                    value={course.startDate}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 text-base border-2 border-gray-200 rounded-lg bg-white text-gray-800 transition-all duration-300 focus:outline-none focus:border-primary-500 focus:shadow-lg"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    name="endDate"
                                    value={course.endDate}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 text-base border-2 border-gray-200 rounded-lg bg-white text-gray-800 transition-all duration-300 focus:outline-none focus:border-primary-500 focus:shadow-lg"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Action
                                </label>
                                <button 
                                    type="submit" 
                                    className="w-full px-6 py-3 bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-semibold rounded-lg transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-50"
                                >
                                    {editing ? 'Update Course' : 'Add Course'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
                <h2 className="text-2xl font-bold mb-4">Course List</h2>
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Course Name</TableCell>
                                <TableCell>Start Date</TableCell>
                                <TableCell>End Date</TableCell>
                                <TableCell>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {courses.map((c) => (
                                <TableRow key={c._id}>
                                    <TableCell>{c.name}</TableCell>
                                    <TableCell>{new Date(c.startDate).toLocaleDateString()}</TableCell>
                                    <TableCell>{new Date(c.endDate).toLocaleDateString()}</TableCell>
                                    <TableCell>
                                        <Button onClick={() => handleEdit(c)} variant="contained" color="primary">Edit</Button>
                                        <Button onClick={() => handleDelete(c._id)} variant="contained" color="secondary">Delete</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </main>
        </Container>
    );
};

export default CourseManager;