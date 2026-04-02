import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { images } from "../constants";
import { CustomButton, FormField } from "../components";
import { getAppwriteErrorMessage, getCurrentUser, signIn } from "../lib/appwrite";
import { useGlobalContext } from "../context/GlobalProvider";

const SignInPage = () => {
  const navigate = useNavigate();
  const { setUser, setIsLogged } = useGlobalContext();
  const [isSubmitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  const submit = async (event) => {
    event.preventDefault();

    if (!form.email || !form.password) {
      window.alert("Please fill in all fields");
      return;
    }

    setSubmitting(true);
    try {
      await signIn(form.email, form.password);
      const result = await getCurrentUser();
      setUser(result);
      setIsLogged(true);
      localStorage.setItem("civix.isLogged", "true");
      localStorage.setItem("civix.user", JSON.stringify(result));
      navigate("/project", { replace: true });
    } catch (error) {
      window.alert(getAppwriteErrorMessage(error, "sign in"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page auth-page">
      <section className="auth-shell">
        <div className="auth-grid">
          <div className="auth-visual">
            <div className="auth-badge">Civil project control center</div>
            <div className="header-stack">
              <img src={images.logo} alt="Civix" className="logo" />
              <h1>Log in to your workspace.</h1>
            </div>
            <p className="auth-copy">
              Access project records, video uploads, and operational tracking from a streamlined
              dashboard built for field and office teams.
            </p>
            <div className="auth-stats">
              <div className="stat-pill">
                Access
                <strong>Secure sign in</strong>
              </div>
              <div className="stat-pill">
                Workflows
                <strong>Project focused</strong>
              </div>
              <div className="stat-pill">
                UI
                <strong>Minimal and fast</strong>
              </div>
            </div>
            <img src={images.cards} alt="dashboard preview" className="auth-media" />
          </div>

          <div className="auth-panel">
            <form className="form form--compact" onSubmit={submit}>
              <div className="header-stack">
                <p className="page-kicker">Sign in</p>
                <h2>Welcome back</h2>
                <p>Use your account to continue to projects, uploads, and reporting.</p>
              </div>

              <FormField
                title="Email"
                value={form.email}
                onChange={(value) => setForm({ ...form, email: value })}
                placeholder="name@example.com"
                type="email"
                required
              />
              <FormField
                title="Password"
                value={form.password}
                onChange={(value) => setForm({ ...form, password: value })}
                type="password"
                required
              />

              <CustomButton
                type="submit"
                title="Sign In"
                isLoading={isSubmitting}
                className="btn--block"
              />

              <p className="secondary-copy">
                Don't have an account? <Link to="/sign-up">Sign up</Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
};

export default SignInPage;
