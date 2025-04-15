export default function Checkbox({ label, checked, onChange, name }) {
  return (
    <label
      className={`flex items-center w-full px-4 py-3 rounded-lg cursor-pointer transition-all duration-300 mb-5
      ${
        checked
          ? "border-2 border-[var(--primary)] bg-[rgba(255,255,255,0.1)] shadow-[var(--primary)] scale-105"
          : "border border-[var(--gray)] bg-[rgba(255,255,255,0.05)] scale-100"
      }`}
    >
      <div
        className={`flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-md border-2 my-auto transition-all duration-300
        ${
          checked
            ? "border-[var(--primary)] bg-[var(--primary)] scale-110"
            : "border-[var(--gray)] bg-transparent scale-100"
        }`}
      >
        {checked ? (
          <svg
            className="w-4 h-4 text-white transition-opacity duration-300 opacity-100"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        ) : (
          <svg
            className="w-4 h-4 text-[var(--gray)] transition-opacity duration-300 opacity-100"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            viewBox="0 0 24 24"
          >
            <rect
              x="4"
              y="4"
              width="16"
              height="16"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        )}
      </div>

      <span className="text-lg font-semibold text-white ml-3 p-4">{label}</span>

      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        name={name}
        value={label}
        className="hidden"
      />
    </label>
  );
}
