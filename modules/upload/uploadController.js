import {
  uploadToCloudinary,
  deleteFromCloudinary,
  uploadMultipleToCloudinary,
} from "../../config/cloudinary.js";

export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    let resourceType = "auto";
    if (req.file.mimetype.startsWith("image/")) {
      resourceType = "image";
    } else if (req.file.mimetype.startsWith("video/")) {
      resourceType = "video";
    } else {
      resourceType = "raw";
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      "uploads",
      resourceType,
      req.file.originalname
    );

    if (result.success) {
      res.status(200).json({
        message: "File uploaded successfully",
        data: result,
      });
    } else {
      res.status(500).json({
        message: "Failed to upload file",
        error: result.error,
      });
    }
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const uploadMultipleFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }

    const results = await uploadMultipleToCloudinary(req.files, "uploads");

    const successfulUploads = results.filter((r) => r.success);
    const failedUploads = results.filter((r) => !r.success);

    res.status(200).json({
      message: "Files upload completed",
      successful: successfulUploads.length,
      failed: failedUploads.length,
      data: successfulUploads,
      errors: failedUploads,
    });
  } catch (error) {
    console.error("Multiple upload error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    if (!req.file.mimetype.startsWith("image/")) {
      return res.status(400).json({ message: "File must be an image" });
    }

    // Upload avatar with transformation
    const result = await uploadToCloudinary(
      req.file.buffer,
      "avatars",
      "image",
      req.file.originalname,
      {
        width: 300,
        height: 300,
        crop: "fill",
        gravity: "face",
        quality: "auto",
        fetch_format: "auto",
      }
    );

    if (!result.success) {
      return res.status(500).json({
        message: "Failed to upload image",
        error: result.error,
      });
    }

    return res.status(200).json({
      message: "Image uploaded successfully",
      data: {
        secure_url: result.secure_url,
        public_id: result.public_id,
      },
    });

  } catch (error) {
    console.error("Image upload error:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Upload document specifically
 */
export const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No document uploaded" });
    }

    // Validate document types
    const allowedDocumentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'application/json',
      'text/csv'
    ];

    if (!allowedDocumentTypes.includes(req.file.mimetype)) {
      return res.status(400).json({ message: "Invalid document type" });
    }

    const result = await uploadToCloudinary(
      req.file.buffer, 
      "documents", 
      "raw",
      req.file.originalname
    );

    if (result.success) {
      res.status(200).json({
        message: "Document uploaded successfully",
        data: result,
      });
    } else {
      res.status(500).json({
        message: "Failed to upload document",
        error: result.error,
      });
    }
  } catch (error) {
    console.error("Document upload error:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Delete file from Cloudinary
 */
export const deleteFile = async (req, res) => {
  try {
    const { publicId, resourceType = "image" } = req.body;

    if (!publicId) {
      return res.status(400).json({ message: "Public ID is required" });
    }

    const result = await deleteFromCloudinary(publicId, resourceType);

    if (result.success) {
      res.status(200).json({
        message: "File deleted successfully",
        data: result,
      });
    } else {
      res.status(500).json({
        message: "Failed to delete file",
        error: result.error,
      });
    }
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ message: error.message });
  }
};