const express = require('express');
const bcrypt = require('bcryptjs'); // For password hashing
const { authPool: db } = require('../../../db'); // MySQL connection
const router = express.Router();
const jwt = require("jsonwebtoken");
const StatusModel = require("../../models/statusModel");

// // Register User API
// router.post('/register', async (req, res) => {
//     try {
//         const { name, email, password } = req.body;

//         // Check if user already exists
//         const [existingUser] = await db.execute('SELECT * FROM users WHERE email = ? OR name = ?', [email, name]);
//         if (existingUser.length > 0) {
//             return res.status(400).json({ message: 'User already exists' });
//         }

//         // Hash password before saving
//         const hashedPassword = await bcrypt.hash(password, 10);

//         // Insert user into database
//         await db.execute('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword]);

//         res.status(201).json({ message: 'User registered successfully' });
//     } catch (error) {
//         console.error('Register Error:', error);
//         res.status(500).json({ message: 'Internal server error' });
//     }
// });

// Login User API
router.post('/validateLogin', async (req, res) => {
    try {
        const { loginId, password } = req.body;
        
        // Check if user already exists
        const [user] = await db.execute('SELECT * FROM users WHERE email = ? OR username = ?', [loginId, loginId]);
        if (user.length === 0) {
            return res.status(400).json({ message: 'Login failed! Username or Email is invalid/not found.' });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user[0].password);
        if (!isMatch) {
            return res.status(400).json({ message: "Login failed! Password incorrect." });
        }

        // Get additional information for User details
        let [statusDetails] = await StatusModel.getStatusByCodeAndType(user[0].status, 'user');

        let userDetails = {
            ...user[0],
            statusDetails,
        }

        // Generate JWT Token
        const token = jwt.sign(
            { userDetails: userDetails, },  // Payload
                process.env.JWT_SECRET,  // Secret key
            { expiresIn: "1h" } // Token expires in 1 hour
        );

        res.json({ message: "Login successful", token });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: 'Internal server error\n' + error.message });
    }
});

module.exports = router;
