const express = require('express');
const CookieParser = require('cookie-parser');
const authRouter = require('./routes/Auth.route');

const app = express();

app.use('/api', authRouter)

app.use(express.json())
app.use(CookieParser())

module.exports = app