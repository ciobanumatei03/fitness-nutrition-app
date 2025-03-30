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
        className={`px-2 text-[1rem] transition-all duration-300 ${
          value ? "text-sm text-[hsl(242,62%,85%)]" : "text-gray-200"
        }`}
      >
        {label}
      </legend>

      <input
        type={type}
        name={name}
        defaultValue={value}
        placeholder={placeholder}
        className="w-full bg-transparent text-white text-lg focus:outline-none placeholder-gray-400"
      />

      {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
    </fieldset>
  );
}
