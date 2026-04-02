import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";

import { images } from "./constants";
import Loader from "./components/Loader";
import { useGlobalContext } from "./context/GlobalProvider";
import CreatePage from "./pages/CreatePage";
import HomePage from "./pages/HomePage";
import ProfilePage from "./pages/ProfilePage";
import ProjectPage from "./pages/ProjectPage";
import SearchPage from "./pages/SearchPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import TransPage from "./pages/TransPage";
import WelcomePage from "./pages/WelcomePage";

const ProtectedRoute = ({ children }) => {
  const { loading, isLogged } = useGlobalContext();

  if (loading) return <Loader isLoading />;
  if (!isLogged) return <Navigate to="/sign-in" replace />;

  return children;
};

const AppNav = () => {
  const location = useLocation();
  const { isLogged, user } = useGlobalContext();

  if (!isLogged) return null;

  const navItems = [
    { to: "/project", label: "Projects" },
    { to: "/home", label: "Home" },
    { to: "/trans", label: "Trans" },
    { to: "/create", label: "Create" },
    { to: "/profile", label: "Profile" },
  ];

  return (
    <header className="app-nav">
      <Link to="/project" className="brand-mark">
        <img src={images.logoSmall} alt="Civix" className="brand-logo" />
        <div>
          <p className="brand-kicker">CIVIX</p>
          <strong className="brand-name">Civil Project Suite</strong>
        </div>
      </Link>

      <nav className="nav-links" aria-label="Primary navigation">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={location.pathname === item.to ? "nav-link active" : "nav-link"}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="nav-user">
        <span className="nav-user-label">Signed in as</span>
        <strong>{user?.username || "User"}</strong>
      </div>
    </header>
  );
};

const App = () => {
  return (
    <div className="app-shell">
      <AppNav />
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />

        <Route
          path="/project"
          element={
            <ProtectedRoute>
              <ProjectPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/search/:query"
          element={
            <ProtectedRoute>
              <SearchPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create"
          element={
            <ProtectedRoute>
              <CreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trans"
          element={
            <ProtectedRoute>
              <TransPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;
