const mongoose = require("mongoose")

const songSchema = new mongoose.Schema({
    url: {
        type: String,
        required: true
    },
    posterUrl: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    artist: {
        type: String,
        required: true
    },
    mood: {
        type: String,
        enum: {
            values: ["neutral", "sad", "happy", "surprised"]
        }
    }
},
{createdAt: true, updatedAt: true})

const songModel = mongoose.model("songs", songSchema)

module.exports = songModel