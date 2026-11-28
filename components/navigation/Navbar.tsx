import Link from "next/link";
import { Wordmark } from "@/components/navigation/Wordmark";
import { buttonClass } from "@/components/ui/Button";

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-paper/92">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Wordmark />
        <nav className="flex items-center gap-2 sm:gap-6" aria-label="Primary">
          <Link href="/#how" className="ink-link hidden text-[15px] md:inline-flex">
            How it works
          </Link>
          <Link href="/#timing" className="ink-link hidden text-[15px] md:inline-flex">
            Timing
          </Link>
          <Link href="/lab" className={buttonClass("solid", undefined, "small")}>
            Enter the lab
          </Link>
        </nav>
      </div>
      <div className="rule-faint mx-auto max-w-[1360px]" aria-hidden="true" />
    </header>
  );
}
