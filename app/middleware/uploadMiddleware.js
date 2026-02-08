import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

// Use memory storage for testing
// const storage = multer.memoryStorage();

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "user-profiles",
    resource_type: "image",
  }),
});


const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    // Accept only images
    const allowedMimes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error("Invalid file type. Only JPEG, PNG and GIF are allowed."),
        false,
      );
    }
  },
});

// Simple exports - no error wrapping
export const uploadSingle = upload.single("image");
export const uploadMultiple = upload.array("images", 10);
