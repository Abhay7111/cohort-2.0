const songRoutes = require("express").Router()
const songController = require("../controllers/Song.controller")
const upload = require('../middleware/upload.middleware')
const authUser = require("../middleware/auth.middleware")

songRoutes.post(
    '/',
    authUser,
    upload.fields([{ name: "song", maxCount: 1 }, { name: "poster", maxCount: 1 }]),
    songController.uploadSongController
)
songRoutes.get('/', songController.getSongwithMood)

module.exports = songRoutes