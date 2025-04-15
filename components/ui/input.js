export default function Input({
  label,
  type = "text",
  name,
  value,
  placeholder,
  error,
}) {
  return (
    <fieldset
      className={`relative w-full border-2 rounded-lg p-3 transition-all duration-300 
      ${
        error
          ? "border-red-500"
          : "border-gray-500 focus-within:border-[var(--primary)]"
      } `}
    >
      <legend
        className={`px-2 text-[14px] text-white transition-all duration-300`}
      >
        {label}
      </legend>

      <input
        type={type}
        name={name}
        defaultValue={value}
        placeholder={placeholder}
        className={`w-full bg-transparent text-white text-lg focus:outline-none placeholder-gray-400 ${
          type === "number" ? "appearance-none" : ""
        }`}
      />

      {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
    </fieldset>
  );
}
