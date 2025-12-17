// components/ButtonSection.jsx

export default function ButtonSection({
  onClick,
  label,
  disabled = false,
  customStyle = "",
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        mt-3 w-full
        py-2.5 px-4
        bg-primary text-text-header
        rounded-lg
        border border-primary
        font-semibold
        shadow-sm hover:shadow-md
        hover:bg-primary/90
        focus:outline-none focus:ring-2 focus:ring-primary/50
        transition-all duration-200 ease-out
        disabled:opacity-60 disabled:cursor-not-allowed
        ${customStyle}
      `}
    >
      {label}
    </button>
  );
}
