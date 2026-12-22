import { v2 as cloudinary } from "cloudinary";
import configur from "../config/configur";
import multer from "multer";
import { AppError } from "./AppError";
import httpStatus from "http-status";

// configur the cloudinary
cloudinary.config({
  cloud_name: configur.cloudinary_cloud_name,
  api_key: configur.cloudinary_api_key,
  api_secret: configur.cloudinary_api_secret,
});


// multer memory storage
const storage = multer.memoryStorage(); 

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // সর্বোচ্চ 5MB ছবি অ্যালাউ হবে
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new AppError(httpStatus.BAD_REQUEST, "Only image files are allowed!") as any, false);
    }
  },
});


// Buffer to upload the image cloudinary
export const uploadImageToCloudinary = ( fileBuffer: Buffer, folder = "car-rental/cars"): Promise<string> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new AppError(httpStatus.INTERNAL_SERVER_ERROR, "Failed to upload image to Cloudinary")
          );
        }
        resolve(result.secure_url);
      }
    );

    uploadStream.end(fileBuffer);
  });
};