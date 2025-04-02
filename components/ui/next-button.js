export default function NextButton({ onClick, disabled }) {
  return (
    <button
      className={`mt-6 w-full bg-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg 
        ${
          disabled
            ? "opacity-50 cursor-auto"
            : "hover:bg-[var(--primary-dark)] transition-all duration-300 hover:scale-105"
        }`}
      disabled={disabled}
    >
      Next
    </button>
  );
}
