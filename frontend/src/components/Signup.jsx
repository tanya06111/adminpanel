
// src/Signup.jsx
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { signup } from '../features/authSlice';
import { useNavigate } from 'react-router-dom';
import './Signup.css'

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    dob: '',
    image: null,
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    
    // Name validation - only alphabets
    if (!/^[A-Za-z]+$/.test(formData.firstName)) {
      newErrors.firstName = 'First name must contain only alphabets';
    }
    if (!/^[A-Za-z]+$/.test(formData.lastName)) {
      newErrors.lastName = 'Last name must contain only alphabets';
    }
    
    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Password validation - at least 8 characters and 1 special character
    if (!/^(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/.test(formData.password)) {
      newErrors.password = 'Password must be at least 8 characters long and contain at least one special character (!@#$%^&*)';
    }
    
    // Date validation
    if (!formData.dob) {
      newErrors.dob = 'Date of birth is required';
    }
    
    // Image validation
    if (!formData.image) {
      newErrors.image = 'Profile image is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'image') {
      setFormData({ ...formData, image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    const data = new FormData();
    Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
    });

    try {
        await dispatch(signup(data)).unwrap();
        alert('Signup successful! Redirecting to login...');
        window.location.href = '/login';
    } catch (error) {
        console.error('Signup error:', error);
        let errorMessage = 'An error occurred during signup.';
        
        if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        alert(errorMessage);
    } finally {
        setIsLoading(false);
    }
};

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h1 className="signup-title">Create Account</h1>
        <form onSubmit={handleSubmit} encType="multipart/form-data" className="signup-form">
          <div className="form-group">
            <input 
              type="text" 
              name="firstName" 
              placeholder="First Name" 
              value={formData.firstName}
              onChange={handleChange} 
              className={errors.firstName ? 'error' : ''}
              required 
            />
            {errors.firstName && <span className="error-message">{errors.firstName}</span>}
          </div>
          
          <div className="form-group">
            <input 
              type="text" 
              name="lastName" 
              placeholder="Last Name" 
              value={formData.lastName}
              onChange={handleChange} 
              className={errors.lastName ? 'error' : ''}
              required 
            />
            {errors.lastName && <span className="error-message">{errors.lastName}</span>}
          </div>
          
          <div className="form-group">
            <input 
              type="email" 
              name="email" 
              placeholder="Email" 
              value={formData.email}
              onChange={handleChange} 
              className={errors.email ? 'error' : ''}
              required 
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>
          
          <div className="form-group">
            <input 
              type="password" 
              name="password" 
              placeholder="Password" 
              value={formData.password}
              onChange={handleChange} 
              className={errors.password ? 'error' : ''}
              required 
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>
          
          <div className="form-group">
            <input 
              type="date" 
              name="dob" 
              value={formData.dob}
              onChange={handleChange} 
              className={errors.dob ? 'error' : ''}
              required 
            />
            {errors.dob && <span className="error-message">{errors.dob}</span>}
          </div>
          
          <div className="form-group">
            <input 
              type="file" 
              name="image" 
              accept="image/*" 
              onChange={handleChange} 
              className={errors.image ? 'error' : ''}
              required 
            />
            {errors.image && <span className="error-message">{errors.image}</span>}
          </div>
          
          <button type="submit" disabled={isLoading} className="signup-button">
            {isLoading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        
        <div className="login-link">
          Already have an account? <button onClick={() => navigate('/login')}>Login here</button>
        </div>
      </div>
    </div>
  );
};

export default Signup;