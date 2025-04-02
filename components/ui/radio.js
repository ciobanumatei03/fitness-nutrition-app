export default function Radio({ label, value, name, checked, onChange }) {
  return (
    <label className="inline-flex items-center space-x-2 cursor-pointer">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="accent-primary hover:bg-primary-dark hover:shadow-[0_0_20px_0_rgba(0,0,0,0.1)]"
      />
      <span>{label}</span>
    </label>
  );
}
