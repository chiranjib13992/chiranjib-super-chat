const passport = require('passport');
const localStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const User = require('../models/user.model');

passport.use(
    new localStrategy({
        usernameField: 'email',
        passwordField: 'password'
    }, async (email, password, done) =>{
        try {
            const user = await User.findOne({ email });
            if(!user){
             return done(null, false, 'Email is not registered...');
            } else if( !verifyPassword(password, user)){
                return done(null, false, 'Invalid Username or Password.');
            } else {
                //authnetication success
                return done(null, user);
            }
        } catch (err) {
            
        }
    })
)

function verifyPassword(password, user){
    return bcrypt.compareSync(password, user.password);
}