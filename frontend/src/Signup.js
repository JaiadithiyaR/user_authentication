import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Validation from './SignupValidation.js';
import axios from 'axios';

function Signup() {
    const [values, setValues] = useState({
        name: '',
        email: '',
        password: ''
    });
    
    const [errors, setErrors] = useState({});
    const [backendError, setBackendError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInput = (event) => {
        setValues(prev => ({ ...prev, [event.target.name]: event.target.value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        
        // Clear previous backend errors
        setBackendError('');
        
        // Client-side validation
        const validationErrors = Validation(values);
        setErrors(validationErrors);

        // Check if there are any validation errors
        if (validationErrors.name || validationErrors.email || validationErrors.password) {
            return; // Stop if validation fails
        }

        // If validation passes, send to backend
        setLoading(true);
        
        try {
            const response = await axios.post('https://auth-backend-vync.onrender.com/api/signup', {
                name: values.name,
                email: values.email,
                password: values.password
            });

            if (response.data.success) {
                // Store token and user info in localStorage
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                
                // Show success message
                alert('Signup successful! Welcome ' + response.data.user.name);
                
                // Redirect to home/dashboard page
                navigate('/home');
            }
        } catch (error) {
            setLoading(false);
            
            if (error.response && error.response.data) {
                // Backend returned an error
                setBackendError(error.response.data.message);
            } else {
                // Network or other error
                setBackendError('Unable to connect to server. Please try again.');
            }
        }
    };

    return (
        <div className="d-flex justify-content-center align-items-center bg-primary vh-100">
            <div className="bg-white p-3 rounded w-25">
                <h2>Sign-Up</h2>
                
                {/* Display backend error if exists */}
                {backendError && (
                    <div className="alert alert-danger" role="alert">
                        {backendError}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="name"><strong>Name</strong></label>
                        <input
                            type="text"
                            name="name"
                            placeholder="Enter your name"
                            className="form-control rounded-0"
                            onChange={handleInput}
                            value={values.name}
                        />
                        {errors.name && <span className="text-danger">{errors.name}</span>}
                    </div>

                    <div className="mb-3">
                        <label htmlFor="email"><strong>Email</strong></label>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            className="form-control rounded-0"
                            onChange={handleInput}
                            value={values.email}
                        />
                        {errors.email && <span className="text-danger">{errors.email}</span>}
                    </div>

                    <div className="mb-3">
                        <label htmlFor="password"><strong>Password</strong></label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter password"
                            className="form-control rounded-0"
                            onChange={handleInput}
                            value={values.password}
                        />
                        {errors.password && <span className="text-danger">{errors.password}</span>}
                    </div>

                    <button 
                        type="submit" 
                        className="btn btn-success w-100"
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Sign up'}
                    </button>

                    <p className="mt-2">You agree to terms and policies</p>
                    
                    <Link 
                        to="/" 
                        className="btn btn-default border w-100 bg-light rounded-0 text-decoration-none"
                    >
                        Login in
                    </Link>
                </form>
            </div>
        </div>
    );
}

export default Signup;