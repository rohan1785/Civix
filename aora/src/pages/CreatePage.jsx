import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { CustomButton, FormField } from "../components";
import { createVideoPost } from "../lib/appwrite";
import { useGlobalContext } from "../context/GlobalProvider";

const CreatePage = () => {
  const { user } = useGlobalContext();
  const navigate = useNavigate();
  const [isSubmitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    video: null,
    thumbnail: null,
    prompt: "",
  });

  const videoName = form.video?.name || "No video selected";
  const thumbnailName = form.thumbnail?.name || "No thumbnail selected";

  const submit = async (event) => {
    event.preventDefault();

    if (!form.title || !form.video || !form.thumbnail || !form.prompt) {
      window.alert("Please provide all fields");
      return;
    }

    setSubmitting(true);
    try {
      await createVideoPost({ ...form, userId: user.$id });
      navigate("/home");
    } catch (error) {
      window.alert(error.message || "Upload failed");
    } finally {
      setSubmitting(false);
      setForm({ title: "", video: null, thumbnail: null, prompt: "" });
    }
  };

  return (
    <main className="page dashboard-layout">
      <header className="dashboard-head">
        <div className="header-stack">
          <p className="page-kicker">Upload</p>
          <h1 className="page-title">Publish project media</h1>
          <p className="page-copy">
            Structured upload flow for worksite clips and supporting thumbnails.
          </p>
        </div>
      </header>

      <section className="section-shell">
        <form className="form form-grid" onSubmit={submit}>
          <div className="form-grid form-grid--two">
            <FormField
              title="Video Title"
              value={form.title}
              placeholder="Give your video a concise title"
              onChange={(value) => setForm({ ...form, title: value })}
              required
            />
            <FormField
              title="Description"
              value={form.prompt}
              placeholder="Short description of the clip"
              onChange={(value) => setForm({ ...form, prompt: value })}
              required
            />
          </div>

          <div className="form-grid form-grid--two">
            <div className="upload-box">
              <div className="header-stack">
                <p className="section-kicker">Media file</p>
                <h2 className="section-title" style={{ fontSize: "1.18rem" }}>
                  Upload Video
                </h2>
              </div>
              <input
                className="file-input"
                type="file"
                accept="video/mp4,video/gif"
                onChange={(event) => setForm({ ...form, video: event.target.files?.[0] || null })}
                required
              />
              <div className="upload-preview-card">
                <span className="upload-preview-label">Selected file</span>
                <div className="file-meta">
                  <span>{videoName}</span>
                </div>
              </div>
            </div>

            <div className="upload-box">
              <div className="header-stack">
                <p className="section-kicker">Preview image</p>
                <h2 className="section-title" style={{ fontSize: "1.18rem" }}>
                  Thumbnail
                </h2>
              </div>
              <input
                className="file-input"
                type="file"
                accept="image/png,image/jpg,image/jpeg,image/*"
                onChange={(event) =>
                  setForm({ ...form, thumbnail: event.target.files?.[0] || null })
                }
                required
              />
              <div className="upload-preview-card">
                <span className="upload-preview-label">Selected file</span>
                <div className="file-meta">
                  <span>{thumbnailName}</span>
                </div>
              </div>
            </div>
          </div>

          <CustomButton
            type="submit"
            title="Submit & Publish"
            isLoading={isSubmitting}
            className="btn--block"
          />
        </form>
      </section>
    </main>
  );
};

export default CreatePage;
