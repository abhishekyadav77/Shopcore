import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import AddressSelector from "../components/AddressSelector";
import useDocumentTitle from "../hooks/useDocumentTitle";
import api from "../services/api";

const titles = { account: "Your account", adminPassword: "Change password", forgot: "Forgot password", reset: "Choose a new password", verify: "Verify your email" };
const labels = { account: "Change password", adminPassword: "Change password", forgot: "Send reset link", reset: "Reset password", verify: "Verify email" };
const fieldClass = "field block w-full mt-1";

export default function Account({ mode }) {
  const user = useSelector((state) => state.auth.user);
  const { token } = useParams();
  const [status, setStatus] = useState({ pending: false, message: "", error: "" });
  const [selected, setSelected] = useState(null);
  const isChangingPassword = mode === "account" || mode === "adminPassword";
  useDocumentTitle(titles[mode]);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setStatus({ pending: true, message: "", error: "" });
    try {
      const authToken = token ? encodeURIComponent(token) : "";
      let response;
      if (mode === "verify") response = await api.get("/auth/verify-email/" + authToken);
      if (mode === "forgot") response = await api.post("/auth/forgot-password", { email: values.get("email") });
      if (mode === "reset") response = await api.post("/auth/reset-password/" + authToken, { password: values.get("password") });
      if (isChangingPassword) {
        response = await api.patch("/auth/change-password", {
          currentPassword: values.get("currentPassword"), newPassword: values.get("password"),
        });
      }
      form.reset();
      setStatus({ pending: false, message: response.data.message, error: "" });
    } catch (err) {
      setStatus({ pending: false, message: "", error: err.message });
    }
  }

  return (
    <section className="surface panel form-panel space-y-5">
      <h1 className="page-title">{titles[mode]}</h1>
      {mode === "account" && (
        <>
          <p>{user.name} · {user.email}</p>
          <h2 className="section-title">Saved addresses</h2>
          <AddressSelector selectedId={selected} onSelect={setSelected} />
          <h2 className="section-title">Change password</h2>
        </>
      )}
      <form onSubmit={submit} className="space-y-3">
        {mode === "forgot" && <label className="field-label">Email<input className={fieldClass} name="email" type="email" autoComplete="email" required /></label>}
        {isChangingPassword && <label className="field-label">Current password<input className={fieldClass} name="currentPassword" type="password" autoComplete="current-password" required /></label>}
        {(mode === "reset" || isChangingPassword) && (
          <label className="field-label">New password<input className={fieldClass} name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
        )}
        <button disabled={status.pending} className="button button-primary">
          {status.pending ? "Submitting…" : labels[mode]}
        </button>
      </form>
      {status.message && <p role="status" className="text-sm text-green-800">{status.message}</p>}
      {status.error && <p role="alert" className="text-red-700">{status.error}</p>}
      {!isChangingPassword && <Link to="/login" className="text-link">Back to log in</Link>}
    </section>
  );
}
