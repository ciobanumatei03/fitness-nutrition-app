export default function Select({ name, options = [], defaultValue, onChange }) {
  return (
    <div className="relative">
      <select
        name={name}
        defaultValue={defaultValue}
        onChange={onChange}
        className="w-full rounded-lg px-4 py-3 text-base bg-[rgba(255,255,255,0.1)] backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] border border-gray-600 text-white appearance-none cursor-pointer pr-10"
      >
        {options.map((opt) => (
          <option
            key={opt}
            value={opt}
            className="bg-[var(--dark)] text-white py-2"
          >
            {opt}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
        <svg
          className="h-5 w-5 text-gray-400"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </div>
  );
}
