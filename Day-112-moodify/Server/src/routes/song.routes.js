const songRoutes = require("express").Router()
const uploadSong = require("../controllers/Song.controller")
const upload = require('../middleware/upload.middleware')

songRoutes.post('/', upload.single("song"), uploadSong.uploadSongController)

module.exports = songRoutes