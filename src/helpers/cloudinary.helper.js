import cloudinary from '../config/cloudinary.js'
import fs from "fs/promises";

const uploadToCloudinary = async (filePath) => {
    try {
        
        const result = await cloudinary.uploader.upload(filePath, {
            resource_type: "image"
        })

        return {
            url: result.secure_url,
            publicId: result.public_id
        }

    } catch (error) {
        console.log('Cloudinary Error', error)
        throw new Error('Error while uploading to cloudinary')
    } finally {
        // Always clean up local file
        try {
            await fs.unlink(filePath);
            console.log("🗑️ Local file deleted:", filePath);
        } catch (err) {
            console.error("Failed to delete local file:", filePath, err);
        }
    }
}

export default uploadToCloudinary