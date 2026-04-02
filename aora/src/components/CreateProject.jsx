import { useState } from "react";

import CustomButton from "./CustomButton";
import { createProject } from "../lib/appwrite";
import { useGlobalContext } from "../context/GlobalProvider";

const CreateProject = ({ onClose, onSuccess }) => {
  const { user } = useGlobalContext();
  const [isSubmitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    clientName: "",
    budget: "",
    projectType: "Labour",
    startDate: "",
    endDate: "",
    status: "ongoing",
    image: null,
  });

  const imageName = form.image?.name || "No file selected";

  const submit = async (event) => {
    event.preventDefault();

    if (!form.clientName || !form.budget || !form.startDate || !form.image) {
      window.alert("Please fill all required fields");
      return;
    }

    setSubmitting(true);
    try {
      await createProject({ ...form, userId: user.$id });
      onSuccess();
      onClose();
    } catch (error) {
      window.alert(error.message || "Project creation failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal-content form"
        onClick={(event) => event.stopPropagation()}
        onSubmit={submit}
      >
        <div className="dashboard-toolbar">
          <div className="header-stack">
            <p className="section-kicker">Project setup</p>
            <h3 className="section-title" style={{ fontSize: "1.35rem" }}>
              Create New Project
            </h3>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="form-grid form-grid--two">
          <input
            className="field-input"
            placeholder="Client Name"
            value={form.clientName}
            onChange={(event) => setForm({ ...form, clientName: event.target.value })}
          />
          <input
            className="field-input"
            placeholder="Budget"
            value={form.budget}
            onChange={(event) => setForm({ ...form, budget: event.target.value })}
          />
        </div>

        <div className="upload-box">
          <div className="header-stack">
            <p className="section-kicker">Project image</p>
            <h4 className="section-title" style={{ fontSize: "1.05rem" }}>
              Upload reference image
            </h4>
          </div>
          <input
            className="file-input"
            type="file"
            accept="image/*"
            onChange={(event) => setForm({ ...form, image: event.target.files?.[0] || null })}
          />
          <div className="file-meta">
            <span>{imageName}</span>
          </div>
        </div>

        <div className="form-grid form-grid--two">
          <select
            className="field-select"
            value={form.projectType}
            onChange={(event) => setForm({ ...form, projectType: event.target.value })}
          >
            <option value="Labour">Labour</option>
            <option value="With-Material">With-Material</option>
            <option value="Consultancy">Consultancy</option>
            <option value="Consultancy+Labour">Consultancy+Labour</option>
          </select>
          <select
            className="field-select"
            value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value })}
          >
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="form-grid form-grid--two">
          <input
            className="field-input"
            type="date"
            value={form.startDate}
            onChange={(event) => setForm({ ...form, startDate: event.target.value })}
          />
          <input
            className="field-input"
            type="date"
            value={form.endDate}
            onChange={(event) => setForm({ ...form, endDate: event.target.value })}
          />
        </div>

        <CustomButton
          type="submit"
          title="Submit Project"
          isLoading={isSubmitting}
          className="btn--block"
        />
      </form>
    </div>
  );
};

export default CreateProject;
