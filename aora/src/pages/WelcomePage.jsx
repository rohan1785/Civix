import { Navigate, useNavigate } from "react-router-dom";

import { images } from "../constants";
import { CustomButton, Loader } from "../components";
import { useGlobalContext } from "../context/GlobalProvider";

const WelcomePage = () => {
  const { loading, isLogged } = useGlobalContext();
  const navigate = useNavigate();

  if (!loading && isLogged) return <Navigate to="/project" replace />;

  return (
    <main className="page auth-page">
      <Loader isLoading={loading} />
      <section className="auth-shell">
        <div className="auth-grid">
          <div className="auth-visual">
            <div className="auth-badge">Civil operations dashboard</div>
            <div className="header-stack">
              <img src={images.logo} alt="Civix" className="logo" />
              <h1>
                Precision-built
                <br />
                for civil project teams.
              </h1>
            </div>
            <p className="auth-copy">
              Track projects, finance, uploads, and progress in a calm, structured workspace
              designed for engineers, contractors, and project managers.
            </p>
            <div className="auth-stats">
              <div className="stat-pill">
                Projects
                <strong>Structured</strong>
              </div>
              <div className="stat-pill">
                Workflow
                <strong>Fast access</strong>
              </div>
              <div className="stat-pill">
                View
                <strong>Desktop ready</strong>
              </div>
            </div>
            <img src={images.cards} alt="dashboard preview" className="auth-media" />
          </div>

          <div className="auth-panel">
            <div className="header-stack">
              <p className="page-kicker">Welcome</p>
              <h2>Continue with your account</h2>
              <p>
                A focused workspace for civil project planning, operational tracking, and team
                visibility.
              </p>
            </div>
            <CustomButton
              title="Continue with Email"
              onClick={() => navigate("/sign-in")}
              className="btn--block"
            />
          </div>
        </div>
      </section>
    </main>
  );
};

export default WelcomePage;
