export default function Radio({ label, value, name, checked, onChange }) {
  return (
    <label className="relative flex items-center gap-4">
      <div className="relative flex items-center justify-center w-9 h-9 rounded-full transition-all duration-300 hover:bg-[rgba(255,255,255,0.1)] cursor-pointer">
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={onChange}
          className="relative appearance-none w-5 h-5 rounded-full border-2 border-gray-400 checked:border-gray-400 transition-all duration-300"
        />
        <div
          className={`absolute w-3 h-3 rounded-full bg-[var(--secondary)] transition-all duration-100 
          ${checked ? "scale-100 opacity-100" : "scale-0 opacity-0"}`}
        />
      </div>
      <span className="text-lg font-medium text-white">{label}</span>
    </label>
  );
}
