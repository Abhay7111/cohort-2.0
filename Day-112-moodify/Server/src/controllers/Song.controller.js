const songModel = require("../models/Song.model")
const storageService = require("../services/storage.service")
const id3 = require("node-id3")

async function uploadSongController(req, res) {
    const songBuffer = req.file.buffer
    const {mood} = req.body
    const file = id3.read(songBuffer)

    if (!file.image?.imageBuffer) {
        return res.status(400).json({ message: "Song file has no embedded cover art" })
    }

    const [songFile, posterFile] = await Promise.all([
        storageService.uploadFile({
        buffer: songBuffer,
        filename: file.title + ".mp3",
        folder: "/cohort-2/moodyfy/songs"
    }),
    storageService.uploadFile({
        buffer: file.image.imageBuffer,
        filename: file.title + ".jpeg",
        folder: "/cohort-2/moodyfy/posters"
    })
    ])

    const song = await songModel.create({
        title: file.title,
        url: songFile.url,
        posterUrl: posterFile.url,
        mood: mood
    })

    console.log(file)
    res.status(201).json({
        message: "song created sucessfully",
        song
    })
}


async function getSongwithMood(req, res) {
    const { mood } = req.query

    const songMood = await songModel.findOne({mood})

    res.status(200).json({
        message:"song fetched successfully with mood query",
        song: songMood
    })

}

module.exports = {
    uploadSongController,
    getSongwithMood
}