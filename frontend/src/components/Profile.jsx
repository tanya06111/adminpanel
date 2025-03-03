
import { useSelector } from 'react-redux';
import './Profile.css'; 
import { Link } from 'react-router-dom';

const Profile = () => {
  const user = useSelector((state) => state.auth.user);

  return (
    <div className="profile-container">
      <h1>Profile</h1>
      {user ? (
        <div className="profile-details">
          <div className="profile-image-container">
            {user.image ? (
              <img className="profile-image" src={user.image} alt="Profile" />
            ) : (
              <div className="placeholder-image">No Image</div>
            )}
          </div>
          <ul className="profile-info-list">
            <li>First Name: {user.firstName}</li>
            <li>Last Name: {user.lastName}</li>
            <li>Email: {user.email}</li>
            <li>Date of Birth: {user.dob}</li>
          </ul>
        </div>
      ) : (
        <p>No user data available.</p>
      )}
       <Link to="/courses" className="courses-button">Courses</Link> {/* Courses button */}
    </div>
  );
};

export default Profile;