const songModel = require("../models/song.model")
const storageService = require("../services/storage.service")
const id3 = require("node-id3")

async function uploadSongController(req, res) {
    const songUpload = req.files?.song?.[0]
    if (!songUpload) {
        return res.status(400).json({ message: "A song file is required" })
    }

    const metadata = id3.read(songUpload.buffer) || {}
    const title = req.body.title?.trim() || metadata.title?.trim()
    const artist = req.body.artist?.trim() || metadata.artist?.trim()
    const mood = req.body.mood
    const posterUpload = req.files?.poster?.[0]
    const posterBuffer = posterUpload?.buffer || metadata.image?.imageBuffer

    if (!title || !artist) {
        return res.status(400).json({ message: "Song title and artist are required when missing from ID3 tags" })
    }

    if (!posterBuffer) {
        return res.status(400).json({ message: "Upload a poster or use a song with embedded cover art" })
    }

    if (!["neutral", "sad", "happy", "surprised"].includes(mood)) {
        return res.status(400).json({ message: "Choose a valid mood" })
    }

    const safeTitle = title.replace(/[\\/:*?"<>|]/g, "-")
    const posterExtension = (posterUpload?.mimetype.split("/")[1] || metadata.image?.mime?.split("/")[1] || "jpeg")
        .replace("jpeg", "jpg")
    const [songFile, posterFile] = await Promise.all([
        storageService.uploadFile({
            buffer: songUpload.buffer,
            filename: `${safeTitle}.mp3`,
            folder: "/cohort-2/moodyfy/songs"
        }),
        storageService.uploadFile({
            buffer: posterBuffer,
            filename: `${safeTitle}.${posterExtension}`,
            folder: "/cohort-2/moodyfy/posters"
        })
    ])

    const song = await songModel.create({
        title,
        artist,
        url: songFile.url,
        posterUrl: posterFile.url,
        mood
    })

    res.status(201).json({
        message: "Song created successfully",
        song
    })
}


async function getSongwithMood(req, res) {
    const { mood } = req.query

    const songs = await songModel.find({mood}).sort({createdAt: -1})

    res.status(200).json({
        message: "songs fetched successfully with mood query",
        songs,
        song: songs[0] ?? null
    })

}

module.exports = {
    uploadSongController,
    getSongwithMood
}