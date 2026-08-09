import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { Button, Input, ToastContainer, useToast } from "../components/ui/index.js";
import { api } from "../api.js";
import "./Pages.css";

export default function ForgotPassword() {
  const { toasts, showToast, dismissToast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    setSubmitting(true);
    try {
      await api.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      showToast(err.message || "Something went wrong — try again", "error");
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
          <h1 className="placeholder__title">Forgot your password?</h1>

          {sent ? (
            <p className="auth-form__switch">
              If an account exists for that email, a reset link has been sent — check your inbox.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form">
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                error={error}
                placeholder="you@yourshop.com"
                autoComplete="email"
              />
              <Button type="submit" loading={submitting} className="auth-form__submit">
                Send reset link
              </Button>
            </form>
          )}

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