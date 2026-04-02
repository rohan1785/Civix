const CustomButton = ({ title, onClick, className = "", isLoading = false, type = "button" }) => {
  return (
    <button
      type={type}
      className={`btn ${className} ${isLoading ? "btn-disabled" : ""}`.trim()}
      onClick={onClick}
      disabled={isLoading}
    >
      {isLoading ? "Please wait..." : title}
    </button>
  );
};

export default CustomButton;
