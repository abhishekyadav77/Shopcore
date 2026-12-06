import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { login } from "../store/authSlice";
import { loginSchema } from "../validators/auth.validators";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function Login() {
  useDocumentTitle("Log in");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error } = useSelector((state) => state.auth);

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data) => {
    const result = await dispatch(login(data));
    if (login.fulfilled.match(result)) navigate(location.state?.from || "/", { replace: true });
  };

  return (
    <section className="surface panel form-panel">
      <h1 className="page-title mb-5">Log in</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div>
          <label htmlFor="login-email" className="field-label mb-1">Email</label>
          <input id="login-email" type="email" autoComplete="username" aria-invalid={Boolean(errors.email)} {...register("email")} className="field w-full" />
          {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="login-password" className="field-label mb-1">Password</label>
          <input id="login-password" type="password" autoComplete="current-password" aria-invalid={Boolean(errors.password)} {...register("password")} className="field w-full" />
          {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>}
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={status === "loading"} className="button button-primary">
          {status === "loading" ? "Logging in…" : "Log in"}
        </button>
      </form>
      <Link to="/forgot-password" className="text-link inline-block text-sm mt-4">Forgot password?</Link>
      <p className="text-sm text-gray-500 mt-4">
        No account? <Link to="/register" className="text-link">Register</Link>
      </p>
    </section>
  );
}