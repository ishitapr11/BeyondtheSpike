import Link from "next/link";
import { HeroSynapse } from "@/components/home/HeroSynapse";
import { StdpCurve } from "@/components/lab/StdpCurve";
import { Footer } from "@/components/navigation/Footer";
import { Navbar } from "@/components/navigation/Navbar";
import { buttonClass } from "@/components/ui/Button";

const STEPS: Array<{ title: string; body: string }> = [
  {
    title: "A spike arrives",
    body: "The sending neuron fires. The spike reaches the terminal, and vesicles release glutamate.",
  },
  {
    title: "Glutamate crosses the cleft",
    body: "The cleft is only about 20 nanometres wide, so glutamate crosses it almost instantly.",
  },
  {
    title: "Receptors respond",
    body: "AMPA receptors let sodium in and depolarize the spine. NMDA receptors open only when glutamate is bound and the spine is already depolarized, which lets calcium in.",
  },
  {
    title: "The synapse changes",
    body: "A large, fast rise in calcium tends to add AMPA receptors (LTP). A smaller, slower rise tends to remove them (LTD).",
  },
];

const LAB_CARDS: Array<{ title: string; body: string }> = [
  { title: "Stronger or weaker", body: "Watch receptors appear and disappear as the synapse learns." },
  { title: "Timing is everything", body: "Slide the gap between two spikes and see the direction of the change flip." },
  { title: "Pairings add up", body: "Repeat a timing ten times and watch the weight build toward its limit." },
];

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="mx-auto max-w-[1360px] px-4 pt-28 pb-16 sm:px-6 lg:px-10">
          <p className="eyebrow">An interactive study of synaptic plasticity</p>
          <h1 className="mt-3 font-display text-[clamp(3.2rem,9vw,7.5rem)] leading-[0.9] tracking-[-0.03em]">
            Beyond the <span className="italic">Spike</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[19px] leading-relaxed text-ink-2">
            What happens after a neuron fires: how the connections between neurons strengthen,
            weaken and learn.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/lab" className={buttonClass("solid")}>
              Enter the lab →
            </Link>
            <Link href="/#how" className={buttonClass("outline")}>
              How a synapse learns
            </Link>
          </div>
          <div className="mt-10">
            <HeroSynapse />
          </div>
          <p className="hand mt-4 text-[22px] text-ink-2">the lab runs entirely in your browser</p>
        </section>

        <section id="how" className="mx-auto max-w-[1360px] scroll-mt-24 px-4 py-16 sm:px-6 lg:px-10">
          <div className="rule" aria-hidden="true" />
          <p className="eyebrow mt-6">01 / How a synapse learns</p>
          <h2 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-[0.95] tracking-[-0.02em]">
            A spike is only <span className="italic">the start.</span>
          </h2>
          <ol className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span className="font-display text-[34px] italic leading-none text-graphite">{index + 1}</span>
                <h3 className="mt-2 text-[17px] font-medium">{step.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="timing" className="mx-auto max-w-[1360px] scroll-mt-24 px-4 py-16 sm:px-6 lg:px-10">
          <div className="rule" aria-hidden="true" />
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-16">
            <div>
              <p className="eyebrow">02 / Timing</p>
              <h2 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-[0.95] tracking-[-0.02em]">
                Timing decides the <span className="italic">direction.</span>
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-ink-2">
                In spike-timing-dependent plasticity the order of two spikes matters. If the sending
                neuron fires a few milliseconds before the receiving one, its input may have helped
                cause that spike, and the synapse strengthens. If it fires after, the synapse
                weakens.
              </p>
              <p className="hand mt-4 text-[22px] leading-snug text-ink-2">
                the closer the spikes, the bigger the change
              </p>
            </div>
            <figure className="sketch bg-paper-2/40 p-3 sm:p-5">
              <StdpCurve />
              <figcaption className="figure-caption mt-2">
                Fig. 2 Change in synaptic strength for one spike pairing, with a time constant of 20
                ms on both sides. Schematic. Real curves vary between synapses.
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-10">
          <div className="rule" aria-hidden="true" />
          <p className="eyebrow mt-6">03 / The lab</p>
          <h2 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-[0.95] tracking-[-0.02em]">
            Try it <span className="italic">yourself.</span>
          </h2>
          <ul className="mt-8 grid gap-x-10 gap-y-6 md:grid-cols-3">
            {LAB_CARDS.map((card, index) => (
              <li key={card.title}>
                <span className="font-mono text-[12px] text-graphite">0{index + 1}</span>
                <h3 className="mt-1 text-[17px] font-medium">{card.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{card.body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Link href="/lab" className={buttonClass("solid")}>
              Enter the lab →
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
