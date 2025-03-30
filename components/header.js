import Logo from "./logo";

export default function Header() {
  return (
    <header className="w-full bg-gradient-to-br from-[hsl(0,7%,94%)] to-[hsl(0,2%,81%)] p-4 shadow-md fixed top-0 z-100 opacity-80">
      <div className="max-w-[1024px] mx-auto">
        <div className="flex flex-row justify-between">
          <Logo />
          <div></div>
        </div>
      </div>
    </header>
  );
}
