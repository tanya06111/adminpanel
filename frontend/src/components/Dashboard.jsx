import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutAuth } from '../features/authSlice';
import axios from 'axios';
import './Dashboard.css';


const Dashboard = () => {
  const [activeSection, setActiveSection] = useState('courses');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    dispatch(logoutAuth());
    navigate('/login');
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'courses':
        return <CourseSection />;
      case 'profile':
        return <ProfileSection />;
      case 'attendance':
        return <AttendanceSection />;
      case 'students':
        return <StudentsSection />;
      default:
        return <CourseSection />;
    }
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Admin Dashboard</h2>
          <p>Welcome, {user?.firstName} {user?.lastName}</p>
        </div>
        
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeSection === 'courses' ? 'active' : ''}`}
            onClick={() => setActiveSection('courses')}
          >
            📚 Courses
          </button>
          <button 
            className={`nav-item ${activeSection === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveSection('profile')}
          >
            👤 Profile
          </button>
          <button 
            className={`nav-item ${activeSection === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveSection('attendance')}
          >
            ⏰ Attendance
          </button>
          <button 
            className={`nav-item ${activeSection === 'students' ? 'active' : ''}`}
            onClick={() => setActiveSection('students')}
          >
            👥 Students
          </button>
        </nav>
        
        <button className="logout-btn" onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <header className="main-header">
          <h1>Admin Course Manager Dashboard</h1>
        </header>
        
        <div className="content-area">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

// Course Section Component
const CourseSection = () => {
  const [courses, setCourses] = useState([]);
  const [newCourse, setNewCourse] = useState({ name: '', startDate: '', endDate: '' });
  const [editing, setEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/courses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
      alert('Error fetching courses');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await axios.put(`http://localhost:5000/courses/${editId}`, newCourse, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEditing(false);
        setEditId(null);
      } else {
        await axios.post('http://localhost:5000/courses', newCourse, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setNewCourse({ name: '', startDate: '', endDate: '' });
      fetchCourses();
    } catch (error) {
      console.error('Error saving course:', error);
      alert('Error saving course');
    }
  };

  const handleEdit = (course) => {
    setNewCourse({
      name: course.name,
      startDate: course.startDate.split('T')[0],
      endDate: course.endDate.split('T')[0],
    });
    setEditing(true);
    setEditId(course._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await axios.delete(`http://localhost:5000/courses/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchCourses();
      } catch (error) {
        console.error('Error deleting course:', error);
        alert('Error deleting course');
      }
    }
  };

  return (
    <div className="section-content">
      <h2>Course Management</h2>
      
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
              placeholder="Enter the full course name here..."
              value={newCourse.name}
              onChange={(e) => setNewCourse({...newCourse, name: e.target.value})}
              required
              className="w-full px-6 py-5 text-xl font-medium border-2 border-gray-200 rounded-xl bg-white text-gray-800 transition-all duration-300 focus:outline-none focus:border-primary-500 focus:shadow-lg focus:shadow-primary-500/20 placeholder-gray-400 hover:border-gray-300"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={newCourse.startDate}
                onChange={(e) => setNewCourse({...newCourse, startDate: e.target.value})}
                required
                className="w-full px-4 py-3 text-base border-2 border-gray-200 rounded-lg bg-white text-gray-800 transition-all duration-300 focus:outline-none focus:border-primary-500 focus:shadow-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={newCourse.endDate}
                onChange={(e) => setNewCourse({...newCourse, endDate: e.target.value})}
                required
                className="w-full px-4 py-3 text-base border-2 border-gray-200 rounded-lg bg-white text-gray-800 transition-all duration-300 focus:outline-none focus:border-primary-500 focus:shadow-lg"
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

      <div className="courses-list">
        <h3>Course List</h3>
        {loading ? (
          <p>Loading courses...</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Course Name</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course._id}>
                  <td>{course.name}</td>
                  <td>{new Date(course.startDate).toLocaleDateString()}</td>
                  <td>{new Date(course.endDate).toLocaleDateString()}</td>
                  <td>
                    <button onClick={() => handleEdit(course)} className="btn-edit">Edit</button>
                    <button onClick={() => handleDelete(course._id)} className="btn-delete">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// Profile Section Component
const ProfileSection = () => {
  const { user } = useSelector((state) => state.auth);
  
  return (
    <div className="section-content">
      <h2>Profile</h2>
      <div className="profile-card">
        <div className="profile-info">
          <h3>{user?.firstName} {user?.lastName}</h3>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Date of Birth:</strong> {user?.dob}</p>
        </div>
      </div>
    </div>
  );
};

// Attendance Section Component
const AttendanceSection = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/attendance', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async (type) => {
    try {
      await axios.post('http://localhost:5000/attendance', { type }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAttendance();
      alert(`Attendance marked: ${type === 'in' ? 'In Time' : 'Out Time'}`);
    } catch (error) {
      console.error('Error marking attendance:', error);
      alert('Error marking attendance');
    }
  };

  return (
    <div className="section-content">
      <h2>Attendance Management</h2>
      
      <div className="attendance-actions">
        <button onClick={() => markAttendance('in')} className="btn-success">
          Mark In Time
        </button>
        <button onClick={() => markAttendance('out')} className="btn-warning">
          Mark Out Time
        </button>
      </div>

      <div className="attendance-list">
        <h3>Today's Attendance</h3>
        {loading ? (
          <p>Loading attendance...</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map(record => (
                <tr key={record._id}>
                  <td>{new Date(record.date).toLocaleDateString()}</td>
                  <td>{record.type === 'in' ? 'In Time' : 'Out Time'}</td>
                  <td>{new Date(record.timestamp).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// Students Section Component
const StudentsSection = () => {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    courseId: ''
  });
  const [loading, setLoading] = useState(false);
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchStudents();
    fetchCourses();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await axios.get('http://localhost:5000/courses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/students', newStudent, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewStudent({ name: '', email: '', courseId: '' });
      fetchStudents();
    } catch (error) {
      console.error('Error adding student:', error);
      alert(error.response?.data?.message || 'Error adding student');
    }
  };

  const handleDeleteStudent = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await axios.delete(`http://localhost:5000/students/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchStudents();
      } catch (error) {
        console.error('Error deleting student:', error);
        alert('Error deleting student');
      }
    }
  };

  return (
    <div className="section-content">
      <h2>Student Management</h2>
      
      <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 animate-slide-in">
        <h2 className="text-2xl font-bold text-center mb-6 bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
          Add New Student
        </h2>
        
        <form onSubmit={handleAddStudent} className="space-y-6">
          <div className="w-full">
            <label className="block text-lg font-semibold text-gray-700 mb-3">
              Student Name
            </label>
            <input
              type="text"
              placeholder="Enter the full student name here..."
              value={newStudent.name}
              onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
              required
              className="w-full px-6 py-5 text-xl font-medium border-2 border-gray-200 rounded-xl bg-white text-gray-800 transition-all duration-300 focus:outline-none focus:border-primary-500 focus:shadow-lg focus:shadow-primary-500/20 placeholder-gray-400 hover:border-gray-300"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Student Email
              </label>
              <input
                type="email"
                placeholder="Enter student email..."
                value={newStudent.email}
                onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                required
                className="w-full px-4 py-3 text-base border-2 border-gray-200 rounded-lg bg-white text-gray-800 transition-all duration-300 focus:outline-none focus:border-primary-500 focus:shadow-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Course
              </label>
              <select
                value={newStudent.courseId}
                onChange={(e) => setNewStudent({...newStudent, courseId: e.target.value})}
                required
                className="w-full px-4 py-3 text-base border-2 border-gray-200 rounded-lg bg-white text-gray-800 transition-all duration-300 focus:outline-none focus:border-primary-500 focus:shadow-lg cursor-pointer"
              >
                <option value="">Select Course</option>
                {courses.map(course => (
                  <option key={course._id} value={course._id}>{course.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Action
              </label>
              <button 
                type="submit" 
                className="w-full px-6 py-3 bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-semibold rounded-lg transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-50"
              >
                Add Student
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="students-list">
        <h3>Student List</h3>
        {loading ? (
          <p>Loading students...</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Assigned Course</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map(student => (
                <tr key={student._id}>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.courseId?.name || 'Unassigned'}</td>
                  <td>
                    <button onClick={() => handleDeleteStudent(student._id)} className="btn-delete">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard; 