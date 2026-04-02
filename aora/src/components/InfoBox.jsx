const InfoBox = ({ title, subtitle }) => {
  return (
    <div className="info-box">
      <p className="info-title">{title}</p>
      {subtitle ? <p className="info-subtitle">{subtitle}</p> : null}
    </div>
  );
};

export default InfoBox;
