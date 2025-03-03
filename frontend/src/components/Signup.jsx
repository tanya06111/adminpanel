
// src/Signup.jsx
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { signup } from '../features/authSlice';

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    dob: '',
    image: null,
  });
  const dispatch = useDispatch();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'image') {
      setFormData({ ...formData, image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
    });

    try {
        await dispatch(signup(data)).unwrap();
        alert('Signup successful! Redirecting to login...');
        window.location.href = '/login';
    } catch (error) {
        // Extracting a meaningful error message
        alert(error.message || 'An error occurred during signup.');
    }
};

  return (
    <div>
      <h1>Signup</h1>
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <input type="text" name="firstName" placeholder="First Name" onChange={handleChange} required />
        <input type="text" name="lastName" placeholder="Last Name" onChange={handleChange} required />
        <input type="email" name="email" placeholder="Email" onChange={handleChange} required />
        <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
        <input type="date" name="dob" onChange={handleChange} required />
        <input type="file" name="image" accept="image/*" onChange={handleChange} required />
        <button type="submit">Signup</button>
      </form>
    </div>
  );
};

export default Signup;

















// import  { useState } from 'react';
// import axios from 'axios';

// const Signup = () => {
//     const [formData, setFormData] = useState({
//         firstName: '',
//         lastName: '',
//         email: '',
//         password: '',
//         dob: '',
//         image: null,
//     });

//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         if (name === 'image') {
//             setFormData({ ...formData, image: e.target.files[0] });
//         } else {
//             setFormData({ ...formData, [name]: value });
//         }
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         const data = new FormData();
//         Object.keys(formData).forEach((key) => {
//             data.append(key, formData[key]);
//         });

//         try {
//             const response = await axios.post('http://localhost:5000/signup', data);
//             console.log('Response from server:', response); // Log the response

//             if (response.data) {
//                 alert('Signup successful! Redirecting to login...');

//                 // Store user data in local storage
//                 const userData = {
//                     firstName: response.data.user.firstName,
//                     lastName: response.data.user.lastName,
//                     email: response.data.user.email,
//                     dob: response.data.user.dob,
//                 };
//                 localStorage.setItem('userData', JSON.stringify(userData));
//                 console.log('User  data stored in local storage:', userData); // Log stored data

//                 // Redirect to login
//                 window.location.href = '/login';
//             } else {
//                 alert('No data returned from server');
//             }
//         } catch (error) {
//             console.error('Error during signup:', error); // Log the error
//             alert('Error signing up: ' + (error.response?.data?.message || error.message));
//         }
//     };

//     return (
//         <div>
//             <h1>Signup</h1>
//             <form onSubmit={handleSubmit} encType="multipart/form-data">
//                 <input type="text" name="firstName" placeholder="First Name" onChange={handleChange} required />
//                 <input type="text" name="lastName" placeholder="Last Name" onChange={handleChange} required />
//                 <input type="email" name="email" placeholder="Email" onChange={handleChange} required />
//                 <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
//                 <input type="date" name="dob" onChange={handleChange} required />
//                 <input type="file" name="image" accept="image/*" onChange={handleChange} required />
//                 <button type="submit">Signup</button>
//             </form>
//         </div>
//     );
// };

// export default Signup;