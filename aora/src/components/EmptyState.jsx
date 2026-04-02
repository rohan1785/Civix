import { useNavigate } from "react-router-dom";

import CustomButton from "./CustomButton";
import { images } from "../constants";

const EmptyState = ({ title, subtitle, buttonTitle = "Back to Home", onButtonClick }) => {
  const navigate = useNavigate();

  return (
    <div className="empty-state">
      <img src={images.empty} alt="empty" className="empty-image" />
      <div className="header-stack">
        <p className="section-kicker">No records yet</p>
        <p className="empty-title">{title}</p>
      </div>
      <p className="empty-subtitle">{subtitle}</p>
      <CustomButton
        title={buttonTitle}
        onClick={onButtonClick || (() => navigate("/home"))}
        className="btn--block"
      />
    </div>
  );
};

export default EmptyState;
