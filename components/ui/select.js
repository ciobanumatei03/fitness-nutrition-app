export default function Select({ name, options = [], defaultValue, onChange }) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
      onChange={onChange}
      className="w-full rounded-lg px-2 py-4 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-primary border-2 border-gray-500"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}
