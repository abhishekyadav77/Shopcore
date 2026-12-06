import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDispatch, useSelector } from "react-redux";
import { addAddress, updateAddress } from "../store/authSlice";

const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  phone: z.string().trim().min(6, "Enter a valid phone number"),
  addressLine1: z.string().trim().min(3, "Address line 1 is required"),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  postalCode: z.string().trim().min(3, "Postal code is required"),
  country: z.string().trim().min(2, "Country is required"),
});

const FIELDS = [
  ["fullName", "Full name"],
  ["phone", "Phone"],
  ["addressLine1", "Address line 1"],
  ["addressLine2", "Address line 2 (optional)"],
  ["city", "City"],
  ["state", "State"],
  ["postalCode", "Postal code"],
  ["country", "Country"],
];

// Shared by "add a new address" and "edit an existing one" — pass `address`
// to edit, omit it to create. onSaved fires after a successful save so the
// parent (e.g. Checkout) can close the form / select the new address.
export default function AddressForm({ address, onSaved, onCancel }) {
  const dispatch = useDispatch();
  const [submitError, setSubmitError] = useState(null);
  const pending = useSelector((state) => state.auth.pendingAddressIds.includes(address?._id || "new"));

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: address || { country: "India" },
  });

  const onSubmit = async (data) => {
    setSubmitError(null);
    try {
      if (address) await dispatch(updateAddress({ addressId: address._id, data })).unwrap();
      else await dispatch(addAddress(data)).unwrap();
      onSaved?.();
    } catch (err) {
      setSubmitError(err);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="surface panel flex flex-col gap-3">
      <div className="grid sm:grid-cols-2 gap-3">
        {FIELDS.map(([name, label]) => (
          <div key={name} className={name.startsWith("addressLine") ? "sm:col-span-2" : ""}>
            <label htmlFor={"address-" + name} className="field-label mb-1">{label}</label>
            <input id={"address-" + name} aria-invalid={Boolean(errors[name])} {...register(name)} className="field w-full" />
            {errors[name] && <p className="text-xs text-red-600 mt-1">{errors[name].message}</p>}
          </div>
        ))}
      </div>

      {submitError && <p className="text-sm text-red-600">{submitError}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="button button-primary">
          {pending ? "Saving…" : "Save address"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="button">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}