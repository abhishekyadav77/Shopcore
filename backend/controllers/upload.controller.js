const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const ApiError = require("../utils/ApiError");
const { uploadBufferToCloudinary, deleteFromCloudinary } = require("../utils/cloudinaryUpload");

const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, "No files were uploaded");
  }
  const results = await Promise.all(req.files.map((file) => uploadBufferToCloudinary(file.buffer)));
  success(res, 201, "Images uploaded", results);
});

// publicId may contain "/" (Cloudinary folders), so it's read from the query
// string, not a route param that Express would otherwise chop early.
const deleteImage = asyncHandler(async (req, res) => {
  const { publicId } = req.query;
  if (!publicId) throw new ApiError(400, "publicId query parameter is required");
  await deleteFromCloudinary(publicId);
  success(res, 200, "Image deleted");
});

module.exports = { uploadImages, deleteImage };