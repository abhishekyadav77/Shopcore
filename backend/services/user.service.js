const User = require("../models/User");
const ApiError = require("../utils/ApiError");

async function listAddresses(userId) {
  const user = await User.findById(userId);
  return user.addresses;
}

// The very first address a user adds becomes their default automatically —
// otherwise they'd have to remember to set one before anything can ship.
async function addAddress(userId, data) {
  const user = await User.findById(userId);

  const shouldBeDefault = !!data.isDefault || user.addresses.length === 0;
  if (shouldBeDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  data.isDefault = shouldBeDefault; // explicit, rather than relying on the schema default applying on save

  user.addresses.push(data);
  await user.save();
  return user.addresses;
}

async function updateAddress(userId, addressId, data) {
  const user = await User.findById(userId);
  const address = user.addresses.id(addressId);
  if (!address) throw new ApiError(404, "Address not found");

  if (data.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  Object.assign(address, data);
  await user.save();
  return user.addresses;
}

// If the deleted address was the default, promote another one automatically —
// never leave the user with saved addresses but no default among them.
async function deleteAddress(userId, addressId) {
  const user = await User.findById(userId);
  const address = user.addresses.id(addressId);
  if (!address) throw new ApiError(404, "Address not found");

  const wasDefault = address.isDefault;
  address.deleteOne();
  if (wasDefault && user.addresses.length > 0) user.addresses[0].isDefault = true;

  await user.save();
  return user.addresses;
}

async function setDefaultAddress(userId, addressId) {
  const user = await User.findById(userId);
  const address = user.addresses.id(addressId);
  if (!address) throw new ApiError(404, "Address not found");

  user.addresses.forEach((a) => {
    a.isDefault = a._id.toString() === addressId;
  });

  await user.save();
  return user.addresses;
}

module.exports = { listAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress };