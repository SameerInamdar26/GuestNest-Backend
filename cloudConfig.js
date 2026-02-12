if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

if (!process.env.CLOUD_NAME || !process.env.CLOUD_API_KEY || !process.env.CLOUD_API_SECRET) {
  console.warn(" Cloudinary env vars missing. Check CLOUD_NAME, CLOUD_API_KEY, CLOUD_API_SECRET");
}

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: process.env.CLOUDINARY_FOLDER || "GuestNest_DEV",
    allowed_formats: ["jpeg", "png", "jpg", "webp"],
  },
});

module.exports = {
  cloudinary,
  storage,
  upload: multer({ storage }),
};