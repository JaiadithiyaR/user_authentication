import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Check if user is logged in
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (!token || !userData) {
            // If not logged in, redirect to login page
            navigate('/');
        } else {
            // Parse and set user data
            setUser(JSON.parse(userData));
        }
    }, [navigate]);

    const handleLogout = () => {
        // Clear localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Redirect to login
        alert('Logged out successfully!');
        navigate('/');
    };

    if (!user) {
        return <div>Loading...</div>;
    }

    return (
        <div className="d-flex justify-content-center align-items-center bg-light vh-100">
            <div className="bg-white p-5 rounded shadow" style={{ minWidth: '400px' }}>
                <h2 className="mb-4">Welcome to Dashboard!</h2>
                
                <div className="card mb-4">
                    <div className="card-body">
                        <h5 className="card-title">User Profile</h5>
                        <p className="card-text"><strong>Name:</strong> {user.name}</p>
                        <p className="card-text"><strong>Email:</strong> {user.email}</p>
                        <p className="card-text"><strong>User ID:</strong> {user.id}</p>
                    </div>
                </div>

                <button 
                    onClick={handleLogout}
                    className="btn btn-danger w-100"
                >
                    Logout
                </button>
            </div>
        </div>
    );
}

export default Home;