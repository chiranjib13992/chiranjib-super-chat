const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { ObjectId } = require('mongodb'); // or mongoose.Types.ObjectId


const dashboardData = {
    title: "Simple Node.js Dashboard",
    user: { name: "Analytics User", role: "Admin" },
    metrics: [
        { title: "Total Users", value: "1,245", trend: "+12.5%", icon: "👥", color: "blue" },
        { title: "Revenue (Last 30D)", value: "$45,900", trend: "+5.2%", icon: "💰", color: "green" },
        { title: "Open Tickets", value: "89", trend: "-3.1%", icon: "🚨", color: "red" },
        { title: "Page Views (Today)", value: "12,045", trend: "+20.8%", icon: "👁️", color: "purple" },
    ],
    recentActivity: [
        { user: "Jane Doe", action: "Created new report 'Q4 Sales'", time: "5 minutes ago" },
        { user: "John Smith", action: "Logged in successfully", time: "1 hour ago" },
        { user: "System", action: "Database backup completed", time: "3 hours ago" },
        { user: "Admin", action: "Updated user permissions", time: "Yesterday" },
    ]
};

router.get('/login', (req, res) => {
    // We pass any potential error messages (e.g., from failed login attempts)
    // The EJS template can use this to display alerts.
    res.render('login', {
        error: req.query.error || null,
        message: req.query.message || null
    });
});

const axios = require('axios');

router.post('/login', async (req, res) => {
    try {
        const { email, password, 'remember-me': rememberMe } = req.body;
        
        if (!email || !password) {
            return res.render('login', { 
                title: 'Login', 
                message: 'Email and password are required',
                email: email 
            });
        }

        // Call your API endpoint
        const apiResponse = await axios.post('http://localhost:4040/api/signIn', {
            email: email.trim(),
            password: password
        }, {
            headers: { 'Content-Type': 'application/json' }
        });

        console.log(apiResponse.data.token, 'apiResponse');

        const token = apiResponse.data['token'];
        
        // ✅ FIXED: Proper async JWT verification
        const decode = await new Promise((resolve, reject) => {
            jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
                if (err) reject(err);
                else resolve(decoded);
            });
        });
                console.log(decode, 'decode kl')


        // Verify user exists in database
        const employee = await User.findOne({ _id: new ObjectId(decode._id) });
        console.log(employee, 'employeek')
        if (!employee) {
            return res.render('login', { 
                title: 'Login', 
                message: 'User not found. Please contact support.',
                email: email 
            });
        }

        // ✅ Set session data (NOW userData is available)
        req.session.user = {
            id: decode._id,
            email: decode.email || email,
            name: decode.name || employee.name
        };
        
        req.session.token = token; // Store token for API calls
        
        if (rememberMe === 'on') { // Checkbox sends 'on'
            req.session.rememberMe = true;
            req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
        }

        res.redirect('/'); // or '/dashboard'
        
    } catch (error) {
        console.error('Login error:', error.response?.data || error.message);
        
        let errorMessage = 'Login failed. Please try again.';
        
        // API errors
        if (error.response?.status === 401) {
            errorMessage = error.response.data?.message || 'Invalid credentials';
        } else if (error.response?.status === 400) {
            errorMessage = error.response.data?.message || 'Invalid input';
        } else if (error.name === 'JsonWebTokenError') {
            errorMessage = 'Invalid token received from server';
        } else if (error.name === 'TokenExpiredError') {
            errorMessage = 'Token expired';
        }

        res.render('login', { 
            title: 'Login', 
            message: errorMessage,
            email: req.body.email || ''
        });
    }
});

router.get('/', (req, res) => {
    res.render('dashboard', dashboardData);
});

module.exports = router;