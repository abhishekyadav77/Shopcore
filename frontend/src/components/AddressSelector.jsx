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
          <label
            key={addr._id}
            className={`surface flex items-start gap-3 p-3 text-sm cursor-pointer ${
              selectedId === addr._id ? "ring-1 ring-[var(--accent)]" : "hover:border-gray-400"
            }`}
          >
            <input
              type="radio"
              name="shippingAddress"
              checked={selectedId === addr._id}
              onChange={() => onSelect(addr._id)}
              className="mt-1"
            />
            <div className="flex-1 min-w-0 break-words">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900">{addr.fullName}</span>
                {addr.isDefault && <span className="text-xs text-gray-500 border border-gray-300 rounded px-1.5 py-0.5">Default</span>}
              </div>
              <p className="text-gray-600">
                {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ""}, {addr.city}, {addr.state} {addr.postalCode}
              </p>
              <p className="text-gray-500">{addr.phone}</p>

              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                <button type="button" onClick={() => setEditingId(addr._id)} className="text-link text-xs">
                  Edit
                </button>
                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => dispatch(setDefaultAddress(addr._id))}
                    disabled={pendingIds.includes(addr._id)}
                    className="text-link text-xs disabled:opacity-50"
                  >
                    Set as default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dispatch(deleteAddress(addr._id))}
                  disabled={pendingIds.includes(addr._id)}
                  aria-label={`Remove address: ${addr.fullName}`}
                  className="text-link danger-link text-xs disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          </label>
        ))}
      </div>

      <button type="button" onClick={() => setEditingId("new")} className="button self-start">
        + Add a new address
      </button>
    </div>
  );
}