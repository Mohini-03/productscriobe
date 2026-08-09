import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { Button, Input, ToastContainer, useToast } from "../components/ui/index.js";
import { api } from "../api.js";
import "./Pages.css";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { toasts, showToast, dismissToast } = useToast();

  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  function validate() {
    const errs = {};
    if (!form.password || form.password.length < 6)
      errs.password = "Password must be at least 6 characters";
    if (form.confirmPassword !== form.password)
      errs.confirmPassword = "Passwords don't match";
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    try {
      await api.resetPassword(token, form.password);
      navigate("/login", { state: { justResetPassword: true } });
    } catch (err) {
      showToast(err.message || "Reset link is invalid or has expired", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="placeholder">
        <div className="container placeholder__inner auth-form-wrap">
          <p className="eyebrow placeholder__eyebrow">Reset password</p>
          <h1 className="placeholder__title">Choose a new password</h1>

          <form onSubmit={handleSubmit} className="auth-form">
            <Input
              label="New password"
              type="password"
              value={form.password}
              onChange={(e) => setField("password", e.target.value)}
              error={errors.password}
              hint="At least 6 characters"
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <Input
              label="Confirm new password"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setField("confirmPassword", e.target.value)}
              error={errors.confirmPassword}
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <Button type="submit" loading={submitting} className="auth-form__submit">
              Update password
            </Button>
          </form>

          <p className="auth-form__switch">
            <Link to="/login">Back to log in</Link>
          </p>
        </div>
      </main>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <Footer />
    </>
  );
}