import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { images } from "../constants";
import { CustomButton, FormField } from "../components";
import { createUser, getAppwriteErrorMessage } from "../lib/appwrite";
import { useGlobalContext } from "../context/GlobalProvider";

const SignUpPage = () => {
  const navigate = useNavigate();
  const { setUser, setIsLogged } = useGlobalContext();
  const [isSubmitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const submit = async (event) => {
    event.preventDefault();

    if (!form.username || !form.email || !form.password) {
      window.alert("Please fill in all fields");
      return;
    }

    setSubmitting(true);
    try {
      const result = await createUser(form.email, form.password, form.username);
      setUser(result);
      setIsLogged(true);
      localStorage.setItem("civix.isLogged", "true");
      localStorage.setItem("civix.user", JSON.stringify(result));
      navigate("/project", { replace: true });
    } catch (error) {
      window.alert(getAppwriteErrorMessage(error, "sign up"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page auth-page">
      <section className="auth-shell">
        <div className="auth-grid">
          <div className="auth-visual">
            <div className="auth-badge">Create a civil workspace</div>
            <div className="header-stack">
              <img src={images.logo} alt="Civix" className="logo" />
              <h1>
                Join the project
                <br />
                management suite.
              </h1>
            </div>
            <p className="auth-copy">
              Build a structured environment for civil project records, team coordination, and fast
              operational review.
            </p>
            <div className="auth-stats">
              <div className="stat-pill">
                Setup
                <strong>Quick onboarding</strong>
              </div>
              <div className="stat-pill">
                Teams
                <strong>Engineers & managers</strong>
              </div>
              <div className="stat-pill">
                Workflow
                <strong>Ready to scale</strong>
              </div>
            </div>
            <img src={images.cards} alt="dashboard preview" className="auth-media" />
          </div>

          <div className="auth-panel">
            <form className="form form--compact" onSubmit={submit}>
              <div className="header-stack">
                <p className="page-kicker">Sign up</p>
                <h2>Start your account</h2>
                <p>Set up access for your civil projects, uploads, and tracking workspace.</p>
              </div>

              <FormField
                title="Username"
                value={form.username}
                onChange={(value) => setForm({ ...form, username: value })}
                required
              />
              <FormField
                title="Email"
                value={form.email}
                onChange={(value) => setForm({ ...form, email: value })}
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
                title="Sign Up"
                isLoading={isSubmitting}
                className="btn--block"
              />
              <p className="secondary-copy">
                Have an account already? <Link to="/sign-in">Log in</Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
};

export default SignUpPage;
