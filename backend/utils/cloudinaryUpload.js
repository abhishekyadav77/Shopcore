const streamifier = require("streamifier");
const cloudinary = require("../config/cloudinary");

// Cloudinary's SDK wants a stream, not a raw buffer — streamifier bridges
// the in-memory Multer buffer into a readable stream, so nothing touches disk.
function uploadBufferToCloudinary(buffer, folder = "shopcore") {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
}

async function deleteFromCloudinary(publicId) {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    // Don't let a Cloudinary cleanup failure block the actual DB operation.
    console.error(`Failed to delete Cloudinary asset ${publicId}:`, err.message);
  }
}

module.exports = { uploadBufferToCloudinary, deleteFromCloudinary };