import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { deleteAddress, setDefaultAddress } from "../store/authSlice";
import AddressForm from "./AddressForm";

// Radio-select list of the user's saved addresses, with inline add/edit.
// Controlled: the parent (Checkout) owns which address id is selected.
export default function AddressSelector({ selectedId, onSelect }) {
  const dispatch = useDispatch();
  const addresses = useSelector((state) => state.auth.user?.addresses) || [];
  const pendingIds = useSelector((state) => state.auth.pendingAddressIds);
  const [editingId, setEditingId] = useState(null); // address _id being edited, or "new"
  const [actionError, setActionError] = useState(null);

  async function runAction(action) {
    setActionError(null);
    try {
      await dispatch(action).unwrap();
    } catch (err) {
      setActionError(err);
    }
  }

  if (editingId) {
    const editingAddress = editingId === "new" ? null : addresses.find((a) => a._id === editingId);
    return (
      <AddressForm
        address={editingAddress}
        onCancel={() => setEditingId(null)}
        onSaved={() => setEditingId(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {addresses.length === 0 && <p className="text-sm text-gray-500">You don't have any saved addresses yet.</p>}

      <div role="radiogroup" aria-label="Shipping address" className="flex flex-col gap-2">
        {addresses.map((addr) => (
          <div
            key={addr._id}
            className={`surface text-sm ${
              selectedId === addr._id ? "ring-1 ring-[var(--accent)]" : "hover:border-gray-400"
            }`}
          >
            <label className="flex cursor-pointer items-start gap-3 px-3 pt-3 pb-1">
              <input
                type="radio"
                name="shippingAddress"
                checked={selectedId === addr._id}
                onChange={() => onSelect(addr._id)}
                className="mt-1"
              />
              <span className="min-w-0 break-words">
                <span className="flex flex-wrap items-center gap-x-2">
                  <span className="font-medium text-gray-900">{addr.fullName}</span>
                  {addr.isDefault && <span className="text-xs text-gray-500 border border-gray-300 rounded px-1.5 py-0.5">Default</span>}
                </span>
                <span className="block text-gray-600">
                  {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ""}, {addr.city}, {addr.state} {addr.postalCode}
                </span>
                <span className="block text-gray-500">{addr.phone}</span>
              </span>
            </label>

            <div className="flex flex-wrap gap-x-3 pl-9 pr-3 pb-2">
              <button type="button" onClick={() => setEditingId(addr._id)} disabled={pendingIds.includes(addr._id)} className="text-link min-h-8 text-xs disabled:opacity-50">
                Edit
              </button>
              {!addr.isDefault && (
                <button
                  type="button"
                  onClick={() => runAction(setDefaultAddress(addr._id))}
                  disabled={pendingIds.includes(addr._id)}
                  className="text-link min-h-8 text-xs disabled:opacity-50"
                >
                  Set as default
                </button>
              )}
              <button
                type="button"
                onClick={() => runAction(deleteAddress(addr._id))}
                disabled={pendingIds.includes(addr._id)}
                aria-label={`Remove address: ${addr.fullName}`}
                className="text-link danger-link min-h-8 text-xs disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {actionError && <p className="text-sm text-red-700" role="alert">{actionError}</p>}
      <button type="button" onClick={() => setEditingId("new")} className="button self-start">
        + Add a new address
      </button>
    </div>
  );
}
