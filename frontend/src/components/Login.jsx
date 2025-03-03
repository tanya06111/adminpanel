
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { login } from '../features/authSlice';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials({ ...credentials, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(login(credentials)).unwrap();
      alert('Login successful! Redirecting to profile...');
      navigate('/profile');
    } catch (error) {
      alert(error);
    }
  };
  const handleSignupClick = () => {
          navigate('/signup'); // Redirect to signup page
      };
    

  return (
    <div>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <input type="email" name="email" placeholder="Email" onChange={handleChange} required />
        <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
        <button type="submit">Login</button>
      </form>
      <button onClick={handleSignupClick}>Signup</button> 
    </div>
  );
};

export default Login;
















// import  { useState } from 'react';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom'; // Import useNavigate from react-router-dom

// const Login = () => {
//     const [credentials, setCredentials] = useState({
//         email: '',
//         password: '',
//     });

//     const navigate = useNavigate(); // Initialize useNavigate

//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         setCredentials({ ...credentials, [name]: value });
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         try {
//             const response = await axios.post('http://localhost:5000/login', credentials);
//             localStorage.setItem('token', response.data.token);
//             alert('Login successful! Redirecting to profile...');
//             navigate('/profile'); // Use navigate to redirect to profile
//         } catch (error) {
//             alert(error.response.data.message);
//         }
//     };

//     const handleSignupClick = () => {
//         navigate('/signup'); // Redirect to signup page
//     };

//     return (
//         <div>
//             <h1>Login</h1>
//             <form onSubmit={handleSubmit}>
//                 <input type="email" name="email" placeholder="Email" onChange={handleChange} required />
//                 <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
//                 <button type="submit">Login</button>
//             </form>
//             <button onClick={handleSignupClick}>Signup</button> {/* Signup button */}
//         </div>
//     );
// };

// export default Login;
