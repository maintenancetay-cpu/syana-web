// components/MenuButton.jsx
import PropTypes from "prop-types";

function MenuButton({ icon: Icon, label, onClick, className = "" }) {
  return (
    <button
      onClick={onClick}
      className={`
        flex flex-col items-center justify-center
        w-28 h-28 sm:w-32 sm:h-32
        bg-primary text-text-header
        rounded-2xl
        shadow-md hover:shadow-lg
        hover:scale-[1.03]
        transition-all duration-200 ease-out
        font-semibold
        focus:outline-none focus:ring-2 focus:ring-primary/50
        ${className}
      `}
      aria-label={label}
    >
      <Icon size={32} aria-hidden="true" />
      <span className="mt-2 text-sm sm:text-base leading-tight">{label}</span>
    </button>
  );
}

MenuButton.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
  className: PropTypes.string,
};

export default MenuButton;
