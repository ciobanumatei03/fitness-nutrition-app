import Link from "next/link";
import { MdOutlineFitnessCenter } from "react-icons/md";

export default function Logo() {
  return (
    <div>
      <Link
        className="flex items-center gap6 justify-center text-2xl font-bold text-[var(--primary)]"
        href="/"
      >
        <MdOutlineFitnessCenter color="000000" size={32} className="mr-2" />
        <span>Fitness App</span>
      </Link>
    </div>
  );
}
