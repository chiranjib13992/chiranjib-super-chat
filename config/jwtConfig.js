const jwt = require('jsonwebtoken');
const User = require('../models/user.model');


const verifyJwtEmpToken = async (req, res, next) => {
try {
    let token;
    if (req.headers && req.headers.authorization) {
        token = req.headers.authorization.split(' ')[1];
      }

    if(!token){
        return res.status(403).send('No token provided');
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decode) => {
        if(err){
            return res.status(401).send('Token authentication failed.');
        }
        try {
            const employee = await User.findOne();
            if(employee){
                req.id = decode._id;
                req.user = decode;
                next()
            } else{
                return res.status(401).send('Authentication failed');
            }
        } catch (err) {
            return res.status(401).send('Authentication failed');
        }
    })

} catch (err) {
    console.log(err);
}
}

function generateJwt(user){
    const data = {
        _id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        masterKey: user.masterKey
    }

    return jwt.sign(data, process.env.JWT_SECRET, 
        {
            expiresIn: process.env.JWT_EXP
        }
    )
}

module.exports = { generateJwt, verifyJwtEmpToken }