import { useState } from "react";

import { icons, images } from "../constants";

const VideoCard = ({ postId, title, creator, avatar, thumbnail, video, onDelete }) => {
  const [play, setPlay] = useState(false);
  const avatarSrc = avatar || images.profile;
  const thumbnailSrc = thumbnail || images.thumbnail;

  return (
    <article className="card">
      <header className="video-header">
        <img
          src={avatarSrc}
          alt={creator}
          className="avatar"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = images.profile;
          }}
        />
        <div>
          <h3 className="video-title">{title}</h3>
          <p className="video-author">{creator}</p>
        </div>
        <button type="button" className="btn--ghost btn--danger" onClick={() => onDelete?.(postId)}>
          Delete
        </button>
      </header>

      {play ? (
        <video
          className="video-player"
          src={video}
          controls
          autoPlay
          onEnded={() => setPlay(false)}
        />
      ) : (
        <button type="button" className="video-thumb-wrap" onClick={() => setPlay(true)}>
          <img
            src={thumbnailSrc}
            alt={title}
            className="video-thumb"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = images.thumbnail;
            }}
          />
          <img src={icons.play} alt="play" className="play-icon" />
        </button>
      )}
    </article>
  );
};

export default VideoCard;
