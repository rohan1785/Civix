import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import useAppwrite from "../lib/useAppwrite";
import { deleteProject, getAllProjects, getAppwriteErrorMessage, signOut } from "../lib/appwrite";
import { CreateProject, EmptyState, ProjectCard, SearchInput } from "../components";
import { useGlobalContext } from "../context/GlobalProvider";

const ProjectPage = () => {
  const navigate = useNavigate();
  const { user, setUser, setIsLogged } = useGlobalContext();
  const { data: projects, refetch } = useAppwrite(getAllProjects);
  const [modalOpen, setModalOpen] = useState(false);
  const [query, setQuery] = useState("");

  const visibleProjects = useMemo(() => {
    if (!query.trim()) return projects;
    return projects.filter((item) =>
      `${item.Client_Name} ${item.Project_Type}`.toLowerCase().includes(query.trim().toLowerCase())
    );
  }, [projects, query]);

  const logout = async () => {
    await signOut();
    setUser(null);
    setIsLogged(false);
    localStorage.removeItem("civix.isLogged");
    localStorage.removeItem("civix.user");
    navigate("/sign-in", { replace: true });
  };

  const stats = useMemo(() => {
    const total = projects.length;
    const ongoing = projects.filter(
      (item) => String(item.Status).toLowerCase() === "ongoing"
    ).length;
    const completed = projects.filter(
      (item) => String(item.Status).toLowerCase() === "completed"
    ).length;
    const pending = projects.filter(
      (item) => String(item.Status).toLowerCase() === "pending"
    ).length;

    return { total, ongoing, completed, pending };
  }, [projects]);

  const handleDeleteProject = async (projectId) => {
    const confirmed = window.confirm("Are you sure you want to delete this project?");
    if (!confirmed) return;

    try {
      await deleteProject(projectId);
      await refetch();
    } catch (error) {
      window.alert(getAppwriteErrorMessage(error, "delete project"));
    }
  };

  return (
    <main className="page dashboard-layout">
      <header className="dashboard-head">
        <div className="header-stack">
          <p className="page-kicker">Projects</p>
          <h1 className="page-title">Civil project dashboard</h1>
          <p className="page-copy">
            Track project status, budget context, and field progress from a structured operational
            view.
          </p>
        </div>
        <button className="link-btn" onClick={logout}>
          Logout
        </button>
      </header>

      <section className="metrics-grid">
        <article className="metric-card">
          <p className="metric-label">Total projects</p>
          <div className="metric-value">{stats.total}</div>
          <p className="metric-note">Active records in the system</p>
        </article>
        <article className="metric-card">
          <p className="metric-label">Ongoing</p>
          <div className="metric-value">{stats.ongoing}</div>
          <p className="metric-note">Currently in execution</p>
        </article>
        <article className="metric-card">
          <p className="metric-label">Pending</p>
          <div className="metric-value">{stats.pending}</div>
          <p className="metric-note">Waiting for action or review</p>
        </article>
        <article className="metric-card">
          <p className="metric-label">Completed</p>
          <div className="metric-value">{stats.completed}</div>
          <p className="metric-note">Closed and archived work</p>
        </article>
      </section>

      <section className="section-shell">
        <div className="dashboard-toolbar">
          <div className="header-stack">
            <p className="section-kicker">Project records</p>
            <h2 className="section-title">My Projects</h2>
          </div>
          <SearchInput placeholder="Search your project" initialQuery={query} />
          <button className="link-btn" onClick={() => setModalOpen(true)}>
            + Create Project
          </button>
        </div>

        <div className="search-shell" style={{ marginTop: 14 }}>
          <input
            className="search-input"
            placeholder="Filter by client or type"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <section className="list" style={{ marginTop: 16 }}>
          {visibleProjects.length ? (
            visibleProjects.map((item) => (
              <ProjectCard
                key={item.$id}
                projectId={item.$id}
                projectType={item.Project_Type}
                budget={item.Budget}
                startDate={item.Start_Date}
                status={item.Status}
                clientName={item.Client_Name}
                imageUrl={item.image}
                onDelete={handleDeleteProject}
              />
            ))
          ) : (
            <EmptyState
              title="No Projects Found"
              subtitle="No projects created yet"
              buttonTitle="Create Project"
              onButtonClick={() => setModalOpen(true)}
            />
          )}
        </section>
      </section>

      {modalOpen ? <CreateProject onClose={() => setModalOpen(false)} onSuccess={refetch} /> : null}
    </main>
  );
};

export default ProjectPage;
