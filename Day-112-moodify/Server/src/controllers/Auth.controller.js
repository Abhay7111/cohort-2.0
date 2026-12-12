const userModel = require('../models/user.model');
const blacklistModel = require('../models/blacklist.model')
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const redis = require('../config/cache')

const expiresin = 2;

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
    {expiresIn: `${expiresin}d`})

    res.cookie('token', token)

    res.status(201).json({
        message: "User registered successfully",
            user:{
                username,
                email
            }
    })
    
}

async function loginUser(req, res){
    const {username, email, password} = req.body;

    const isUserExist = await userModel.findOne({
        $or: [
            {username},
            {email}
        ]
    }).select("+password")

    if(!isUserExist){
        return res.status(400).json({
            message: "Invalid credentials"
        })
    }

    const isPasswordCurrect = await bcrypt.compare(password, isUserExist.password)

    if(!isPasswordCurrect) {
        return res.status(400).json({
            message: "Invalid credentials"
        })
    }

    const token = jwt.sign({
        id: isUserExist._id,
        username: isUserExist.username
    },
    process.env.JWT_SECRET,
    {expiresIn: `${expiresin}d`}
)

    res.cookie('token', token);

    res.status(200).json({
        message: "user loggedin successfully",
        user: {
            id: isUserExist._id,
            username: isUserExist.username,
            email: isUserExist.email
        }
    })
}

async function getme(req, res) {
    const userId = req.user.id

    let user = await userModel.findById(userId).select('-password');

    res.status(200).json({
        user:{
            id: user.id,
            username: user.username,
            email: user.email
        }
    })
}

async function logoutUser(req, res){
    const token = req.cookies.token

    res.clearCookie("token")

    redis.set(token, Date.now().toString(), "EX",60*60*24*expiresin)

    res.status(201).json({
        message: "logout successfully"
    })
}

module.exports = {
    registerUser,
    loginUser,
    getme,
    logoutUser
}