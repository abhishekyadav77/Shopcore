const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");
const userService = require("../services/user.service");

const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await userService.listAddresses(req.user._id);
  success(res, 200, "Addresses fetched", addresses);
});

const addAddress = asyncHandler(async (req, res) => {
  const addresses = await userService.addAddress(req.user._id, req.body);
  success(res, 201, "Address added", addresses);
});

const updateAddress = asyncHandler(async (req, res) => {
  const addresses = await userService.updateAddress(req.user._id, req.params.addressId, req.body);
  success(res, 200, "Address updated", addresses);
});

const deleteAddress = asyncHandler(async (req, res) => {
  const addresses = await userService.deleteAddress(req.user._id, req.params.addressId);
  success(res, 200, "Address deleted", addresses);
});

const setDefaultAddress = asyncHandler(async (req, res) => {
  const addresses = await userService.setDefaultAddress(req.user._id, req.params.addressId);
  success(res, 200, "Default address updated", addresses);
});

module.exports = { listAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress };