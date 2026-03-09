import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
});

/**
 * @param {Buffer} fileBuffer - File buffer from memory storage
 * @param {string} folder - Cloudinary folder name (optional)
 * @param {string} resourceType - 'image', 'video', 'raw', or 'auto'
 * @param {string} originalname - Original file name
 * @param {Object} options - Additional Cloudinary options
 * @returns {Promise<Object>} - Cloudinary upload response
 */
export const uploadToCloudinary = async (fileBuffer, folder = 'uploads', resourceType = 'auto', originalname = 'file', options = {}) => {
    try {
        // Convert buffer to base64
        const base64String = fileBuffer.toString('base64');
        const uploadString = `data:application/octet-stream;base64,${base64String}`;

        const uploadOptions = {
            folder: folder,
            resource_type: resourceType,
            use_filename: true,
            unique_filename: true,
            filename: originalname,
            ...options
        };

        const result = await cloudinary.uploader.upload(uploadString, uploadOptions);
        return {
            success: true,
            secure_url: result.secure_url,
            public_id: result.public_id,
            format: result.format,
            resource_type: result.resource_type,
            bytes: result.bytes,
            original_name: originalname,
        };
    } catch (error) {
        console.error('Cloudinary upload error:', error);
        return {
            success: false,
            error: error.message,
        };
    }
};

/**
 * @param {string} publicId - Cloudinary public ID
 * @param {string} resourceType - 'image', 'video', 'raw'
 * @returns {Promise<Object>} - Cloudinary delete response
 */
export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
    try {
        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType,
        });
        return {
            success: true,
            result: result.result,
        };
    } catch (error) {
        console.error('Cloudinary delete error:', error);
        return {
            success: false,
            error: error.message,
        };
    }
};

/**
 * Upload multiple files to Cloudinary
 * @param {Array} files - Array of file objects with buffer and originalname
 * @param {string} folder - Cloudinary folder name
 * @param {string} resourceType - 'image', 'video', 'raw', or 'auto'
 * @returns {Promise<Array>} - Array of upload results
 */
export const uploadMultipleToCloudinary = async (files, folder = 'uploads', resourceType = 'auto') => {
    try {
        const uploadPromises = files.map(file => 
            uploadToCloudinary(file.buffer, folder, resourceType, file.originalname)
        );
        const results = await Promise.all(uploadPromises);
        return results;
    } catch (error) {
        console.error('Multiple upload error:', error);
        throw error;
    }
};

export default cloudinary;