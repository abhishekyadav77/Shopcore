import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../store/authSlice";
import { registerSchema } from "../validators/auth.validators";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function Register() {
  useDocumentTitle("Register");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status, error } = useSelector((state) => state.auth);

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data) => {
    const result = await dispatch(registerUser(data));
    if (registerUser.fulfilled.match(result)) navigate("/login");
  };

  return (
    <section className="surface panel form-panel">
      <h1 className="page-title mb-5">Create an account</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div>
          <label htmlFor="register-name" className="field-label mb-1">Name</label>
          <input id="register-name" autoComplete="name" aria-invalid={Boolean(errors.name)} {...register("name")} className="field w-full" />
          {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="register-email" className="field-label mb-1">Email</label>
          <input id="register-email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} className="field w-full" />
          {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="register-password" className="field-label mb-1">Password</label>
          <input id="register-password" type="password" autoComplete="new-password" aria-invalid={Boolean(errors.password)} {...register("password")} className="field w-full" />
          {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>}
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={status === "loading"} className="button button-primary">
          {status === "loading" ? "Creating account…" : "Register"}
        </button>
      </form>
      <p className="text-sm text-gray-500 mt-4">
        Already have an account? <Link to="/login" className="text-link">Log in</Link>
      </p>
    </section>
  );
}