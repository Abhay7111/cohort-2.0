const userModel = require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

async function registerUser(req, res) {
    const {username, email, password} = req.body

    const isUserExist = await userModel.findOne({
        $or: [
            {username},
            {email}
        ]
    })

    if(isUserExist){
        return res.status(400).json({
            message: "user already exist with this usernam or email"
        })
    }

    const hash = await bcrypt.hash(password, 12)

    const user = await userModel.create({
        username,
        email,
        password: hash
    })

    const token = jwt.sign({
        id: user._id,
        username: user.username
    },
    process.env.JWT_SECRET,
    {expiresIn: '2d'})

    res.cookie('token', token)

    res.status(201).json({
        message: "User registered successfully",
            user:{
                username,
                email
            }
    })
    
}

function getme(req, res) {
    res.send("hello")
}

module.exports = {
    registerUser,
    getme
}