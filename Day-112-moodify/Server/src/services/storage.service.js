const { default: ImageKit } = require('@imagekit/nodejs')

const clint = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATEKEY
})

async function uploadFile({buffer, filename, folder = ""}) {
    const file = await clint.files.upload({
        file: await ImageKit.toFile(Buffer.from(buffer)),
        fileName: filename,
        folder
    })
    return file
}

module.exports = { uploadFile }