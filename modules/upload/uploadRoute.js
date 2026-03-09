import express from "express";
import {
  uploadFile,
  uploadMultipleFiles,
  uploadImage,
  uploadDocument,
  deleteFile,
} from "../upload/uploadController.js";
import { uploadSingle, uploadMultiple } from "../../modules/upload/uploadMiddleware.js";

const router = express.Router();


router.post("/file", uploadSingle, uploadFile);
router.post("/files", uploadMultiple, uploadMultipleFiles);
router.post("/image", uploadSingle, uploadImage);
router.post("/document", uploadSingle, uploadDocument);
router.delete("/delete", deleteFile);

export default router;