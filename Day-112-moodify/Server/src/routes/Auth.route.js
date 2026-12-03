const { Router } = require('express');
const controller = require('../controllers/Auth.controller')

const authRouter = Router()

authRouter.post('/register', controller.registerUser)
authRouter.post('/login', controller.loginUser)
authRouter.get('/get', controller.getme)

module.exports = authRouter