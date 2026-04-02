import { Link } from "react-router-dom";

import { EmptyState, SearchInput, Trending, VideoCard } from "../components";
import { useGlobalContext } from "../context/GlobalProvider";
import useAppwrite from "../lib/useAppwrite";
import {
  deleteVideoPost,
  getAllPosts,
  getAppwriteErrorMessage,
  getLatestPosts,
} from "../lib/appwrite";

const HomePage = () => {
  const { user } = useGlobalContext();
  const { data: posts, refetch: refetchPosts } = useAppwrite(getAllPosts);
  const { data: latestPosts, refetch: refetchLatestPosts } = useAppwrite(getLatestPosts);

  const handleDeletePost = async (postId) => {
    const confirmed = window.confirm("Delete this published video?");
    if (!confirmed) return;

    try {
      await deleteVideoPost(postId);
      await Promise.all([refetchPosts(), refetchLatestPosts()]);
    } catch (error) {
      window.alert(getAppwriteErrorMessage(error, "delete video"));
    }
  };

  return (
    <main className="page dashboard-layout">
      <header className="dashboard-head">
        <div className="header-stack">
          <p className="page-kicker">Overview</p>
          <h1 className="page-title">Operations feed</h1>
          <p className="page-copy">
            A clean workspace for recent work, uploads, and quick project discovery.
          </p>
        </div>
        <Link to="/project" className="link-btn">
          Back to Projects
        </Link>
      </header>

      <section className="metrics-grid">
        <article className="metric-card">
          <p className="metric-label">Recent videos</p>
          <div className="metric-value">{posts.length}</div>
          <p className="metric-note">Current media records</p>
        </article>
        <article className="metric-card">
          <p className="metric-label">Latest items</p>
          <div className="metric-value">{latestPosts.length}</div>
          <p className="metric-note">Highlighted work stream</p>
        </article>
        <article className="metric-card">
          <p className="metric-label">Focus</p>
          <div className="metric-value">Clarity</div>
          <p className="metric-note">Practical review flow</p>
        </article>
        <article className="metric-card">
          <p className="metric-label">Mode</p>
          <div className="metric-value">Civil</div>
          <p className="metric-note">Built for project teams</p>
        </article>
      </section>

      <section className="section-shell">
        <div className="dashboard-toolbar">
          <div className="header-stack">
            <p className="section-kicker">Search</p>
            <h2 className="section-title">Find anything quickly</h2>
          </div>
          <SearchInput placeholder="Search for anything" />
        </div>

        <div className="content-grid content-grid--split" style={{ marginTop: 16 }}>
          <div className="panel">
            <div className="header-stack">
              <p className="section-kicker">Recent work</p>
              <h3 className="section-title" style={{ fontSize: "1.25rem" }}>
                Latest Deliverables
              </h3>
            </div>
            <Trending posts={latestPosts ?? []} />
          </div>

          <div className="panel">
            <div className="header-stack">
              <p className="section-kicker">Session</p>
              <h3 className="section-title" style={{ fontSize: "1.25rem" }}>
                {user?.username}
              </h3>
              <p className="page-copy">Quick access to recorded work and project video updates.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="list">
        {posts.length ? (
          posts.map((item) => (
            <VideoCard
              key={item.$id}
              postId={item.$id}
              title={item.title}
              thumbnail={item.thumbnail}
              video={item.video}
              creator={item.creator?.username || "Unknown"}
              avatar={item.creator?.avatar || ""}
              onDelete={handleDeletePost}
            />
          ))
        ) : (
          <EmptyState title="No Videos Found" subtitle="No videos created yet" />
        )}
      </section>
    </main>
  );
};

export default HomePage;
