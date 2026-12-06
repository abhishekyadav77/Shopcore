import { Link } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function NotFound() {
  useDocumentTitle("Page not found");
  return (
    <section className="surface state-panel">
      <h1 className="page-title mb-4">404 — Page not found</h1>
      <Link to="/" className="button button-primary">Back to home</Link>
    </section>
  );
}
