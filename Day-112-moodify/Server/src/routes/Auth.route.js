const { Router } = require('express');
const controller = require('../controllers/Auth.controller');
const authUser = require('../middleware/auth.middleware');

const authRouter = Router()

authRouter.post('/register', controller.registerUser)
authRouter.post('/login', controller.loginUser)
authRouter.get('/getme', authUser, controller.getme)
authRouter.get('/logout', controller.logoutUser)

module.exports = authRouter