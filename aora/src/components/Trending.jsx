import { useState } from "react";

import { icons } from "../constants";

const Trending = ({ posts }) => {
  const [activeId, setActiveId] = useState(posts?.[0]?.$id || null);

  if (!posts?.length) return null;

  return (
    <div className="trending-row">
      {posts.map((item) => (
        <button
          type="button"
          key={item.$id}
          className={`trending-item ${activeId === item.$id ? "active" : ""}`}
          onClick={() => setActiveId(item.$id)}
        >
          <img src={item.thumbnail} alt={item.title} className="trending-thumb" />
          <img src={icons.play} alt="play" className="play-icon" />
        </button>
      ))}
    </div>
  );
};

export default Trending;
