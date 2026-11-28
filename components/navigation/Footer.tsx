import Link from "next/link";
import { Wordmark } from "@/components/navigation/Wordmark";

export function Footer() {
  return (
    <footer className="px-4 pt-6 pb-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1360px]">
        <div className="rule" aria-hidden="true" />
        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Wordmark />
            <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-ink-2">
              A schematic 3D synapse and a pair-based spike-timing-dependent plasticity model. The
              drawing is not to scale, and the model does not describe any particular synapse.
            </p>
          </div>
          <div className="flex flex-col gap-2 text-[15px] md:items-end">
            <Link href="/lab" className="ink-link">
              Open the plasticity lab
            </Link>
            <Link href="/#how" className="ink-link">
              How a synapse learns
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
