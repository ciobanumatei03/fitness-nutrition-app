import Link from "next/link";
import Image from "next/image";
export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <Image
        src="/images/logo.png"
        alt="logo"
        width={64}
        height={64}
        quality={100}
        priority
      />
      <span className="text-xl font-bold text-[var(--primary)]">
        Fitness App
      </span>
    </Link>
  );
}
