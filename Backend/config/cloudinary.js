import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";

// CLOUDINARY CONFIGURATION

if (
  !process.env.CLOUDINARY_CLOUD_NAME ||
  !process.env.CLOUDINARY_API_KEY ||
  !process.env.CLOUDINARY_API_SECRET
) {
  console.error(
    "❌ CLOUDINARY ENV VARIABLES ARE MISSING"
  );

  console.error(
    "CLOUDINARY_CLOUD_NAME:",
    process.env.CLOUDINARY_CLOUD_NAME
      ? "FOUND"
      : "MISSING"
  );

  console.error(
    "CLOUDINARY_API_KEY:",
    process.env.CLOUDINARY_API_KEY
      ? "FOUND"
      : "MISSING"
  );

  console.error(
    "CLOUDINARY_API_SECRET:",
    process.env.CLOUDINARY_API_SECRET
      ? "FOUND"
      : "MISSING"
  );
} else {
  console.log(
    "✅ Cloudinary environment variables loaded successfully"
  );
}

cloudinary.config({
  cloud_name:
    process.env.CLOUDINARY_CLOUD_NAME,
  api_key:
    process.env.CLOUDINARY_API_KEY,
  api_secret:
    process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;