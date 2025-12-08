const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const bcrypt = require('bcrypt');
const passport = require('passport');
const { generateJwt } = require('../config/jwtConfig');



router.post('/signup', async (req, res) => {
    const { name, email, password, username, phone } = req.body;

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword, username, phone });
        await newUser.save();

        res.status(201).json({ message: 'User created successfully' });

    } catch (error) {
        console.error('Signup Error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/signIn', async (req, res, next) => {
    passport.authenticate('local', (err, User, info) => {
        if (err) {
            next(err);
        } else if (User) {
            console.log('token generated')
            return res.status(200).json({ token: generateJwt(User) });

        } else {
            return res.status(401).send(info);
        }
    })(req, res, next);
});


module.exports = router;