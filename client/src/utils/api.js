import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to add the auth token to headers
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Add User ID header for prototype/demo auth bypass
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user && user._id) {
                    config.headers['x-user-id'] = user._id;
                }
            } catch (e) {
                console.error('Error parsing user from localStorage', e);
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
