const songRoutes = require("express").Router()
const songController = require("../controllers/Song.controller")
const upload = require('../middleware/upload.middleware')

songRoutes.post('/', upload.single("song"), songController.uploadSongController)
songRoutes.get('/', songController.getSongwithMood)

module.exports = songRoutes