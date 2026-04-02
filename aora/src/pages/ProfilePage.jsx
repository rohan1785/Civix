import { useNavigate } from "react-router-dom";

import useAppwrite from "../lib/useAppwrite";
import { getUserPosts, signOut } from "../lib/appwrite";
import { useGlobalContext } from "../context/GlobalProvider";
import { EmptyState, InfoBox, VideoCard } from "../components";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, setUser, setIsLogged } = useGlobalContext();
  const { data: posts } = useAppwrite(() => getUserPosts(user?.$id));

  const logout = async () => {
    await signOut();
    setUser(null);
    setIsLogged(false);
    navigate("/sign-in", { replace: true });
  };

  return (
    <main className="page dashboard-layout">
      <header className="dashboard-head">
        <div className="header-stack">
          <p className="page-kicker">Profile</p>
          <h1 className="page-title">Account summary</h1>
          <p className="page-copy">
            Manage your civil workspace identity and review recent uploads in one place.
          </p>
        </div>
        <button className="link-btn" onClick={logout}>
          Logout
        </button>
      </header>

      <section className="section-shell profile-layout">
        <div className="profile-summary">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.username} className="avatar-xl" />
          ) : null}
          <div className="header-stack">
            <p className="section-kicker">Signed in user</p>
            <h2 className="section-title">{user?.username || "User"}</h2>
            <p className="page-copy">Civil project coordinator profile and media upload history.</p>
          </div>
          <InfoBox title={posts.length || 0} subtitle="Uploads" />
        </div>

        <div className="profile-stats">
          <InfoBox title={user?.email || "No email"} subtitle="Contact" />
          <InfoBox title="Civil workflow" subtitle="Role" />
          <InfoBox title={posts.length || 0} subtitle="Recorded items" />
        </div>
      </section>

      <section className="list">
        {posts.length ? (
          posts.map((item) => (
            <VideoCard
              key={item.$id}
              title={item.title}
              thumbnail={item.thumbnail}
              video={item.video}
              creator={item.creator?.username || "Unknown"}
              avatar={item.creator?.avatar || user?.avatar || ""}
            />
          ))
        ) : (
          <EmptyState title="No Videos Found" subtitle="No videos found for this profile" />
        )}
      </section>
    </main>
  );
};

export default ProfilePage;
