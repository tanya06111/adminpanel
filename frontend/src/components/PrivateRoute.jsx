
import { Navigate } from 'react-router-dom';

// eslint-disable-next-line react/prop-types
const PrivateRoute = ({ element}) => {
    const token = localStorage.getItem('token'); // Check for token in local storage

    return token ? element : <Navigate to="/login" />; // Redirect to login if not authenticated
};

export default PrivateRoute;