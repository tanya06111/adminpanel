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
                <h1>Course Manager</h1>
                {loading && <p>Loading...</p>}
                {error && <p>{error}</p>}
                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        name="name"
                        value={course.name}
                        onChange={handleChange}
                        placeholder="Course Name"
                    />
                    <input
                        type="date"
                        name="startDate"
                        value={course.startDate}
                        onChange={handleChange}
                    />
                    <input
                        type="date"
                        name="endDate"
                        value={course.endDate}
                        onChange={handleChange}
                    />
                    <button type="submit">{editing ? 'Update Course' : 'Add Course'}</button>
                </form>
                <h2>Course List</h2>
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