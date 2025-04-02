export default function Button({ children, variant = "primary", ...props }) {
  const base = "px-6 py-2 rounded-lg font-medium text-sm transition";

  const styles = {
    primary: `${base} bg-primary text-white hover:bg-primary-dark`,
    outline: `${base} border border-primary text-primary hover:bg-primary/10`,
  };

  return (
    <button className={styles[variant]} {...props}>
      {children}
    </button>
  );
}
