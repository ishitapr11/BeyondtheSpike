import type { ReactNode } from "react";

function Equation({ children }: { children: ReactNode }) {
  return <p className="my-2 font-display text-[21px] leading-snug italic sm:text-[23px]">{children}</p>;
}

const S = ({ children }: { children: ReactNode }) => (
  <sub className="text-[0.6em] not-italic">{children}</sub>
);

const LEAVES_OUT: string[] = [
  "There is no calcium and no NMDA receptor in the model. The rule describes the outcome of plasticity without modelling its cause.",
  "Only pairs of spikes count. Real synapses also respond to bursts, firing rate and patterns of several spikes.",
  "There are no neurons here. The spike times come from the slider, not from a neuron model.",
  "The weight is held between hard limits. There is no homeostasis and no competition between synapses.",
  "The curve values are illustrative. Real timing windows vary with the synapse type, its location and the conditions.",
  "Only AMPA receptor number is shown changing. Real plasticity also involves release from the presynaptic side, spine size and more.",
  "The link from weight to receptor count is a teaching device, and the 3D drawing is schematic and not to scale.",
];

export function Appendix() {
  const items: Array<{ title: string; plain: string; body: ReactNode }> = [
    {
      title: "The timing",
      plain: "Only the order and the spacing of one pair of spikes matters.",
      body: (
        <>
          The time difference is
          <Equation>
            Δt = t<S>post</S> − t<S>pre</S>
          </Equation>
          A positive Δt means the sending neuron fired first. A negative Δt means the receiving
          neuron fired first.
        </>
      ),
    },
    {
      title: "Strengthening (LTP)",
      plain: "If the sender fires just before the receiver, the synapse gets stronger.",
      body: (
        <>
          For Δt &gt; 0
          <Equation>
            Δw = +A<S>+</S> e<sup className="text-[0.6em]">−Δt/τ+</sup>
          </Equation>
          The closer together the spikes, the larger the change.
        </>
      ),
    },
    {
      title: "Weakening (LTD)",
      plain: "If the sender fires just after the receiver, the synapse gets weaker.",
      body: (
        <>
          For Δt &lt; 0
          <Equation>
            Δw = −A<S>−</S> e<sup className="text-[0.6em]">Δt/τ−</sup>
          </Equation>
          The rule is not defined at exactly 0 ms, so this lab uses no change there.
        </>
      ),
    },
    {
      title: "Parameters",
      plain: "Four numbers set the size and the reach of the changes.",
      body: "A+ = 0.05 and A− = 0.055 are the largest change for one pairing, as a fraction of the weight range. The time constants τ+ and τ− are both 20 ms. The values are illustrative and not fitted to a synapse. Making A− slightly larger than A+ is a common modelling choice that keeps weights from growing without limit.",
    },
    {
      title: "Weight and limits",
      plain: "The weight is a number from 0 to 1, and it cannot go past either end.",
      body: "Each pairing adds Δw to the weight. After every pairing the weight is held between 0 and 1. When a weight is at a limit, more pairings in the same direction change nothing.",
    },
    {
      title: "From weight to receptors",
      plain: "A stronger synapse is drawn with more AMPA receptors.",
      body: "The 3D scene shows between 2 and 14 AMPA receptors. The count is round(2 + 12 × weight). In real synapses, adding AMPA receptors is one of the main ways LTP strengthens a synapse and removing them is one of the main ways LTD weakens it.",
    },
    {
      title: "The animation",
      plain: "The flashes show which neuron fired first.",
      body: "When you apply a pairing, glutamate is released from the presynaptic side and each side flashes in the order you chose. The receptors then appear or disappear to match the new weight. The timing in the animation is for clarity and is not to scale.",
    },
  ];

  return (
    <section id="appendix" className="mx-auto max-w-[1360px] scroll-mt-24 px-4 pb-16 sm:px-6 lg:px-10" aria-labelledby="appendix-heading">
      <div className="rule" aria-hidden="true" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(240px,340px)_1fr]">
        <div>
          <p className="eyebrow">Appendix</p>
          <h2 id="appendix-heading" className="mt-2 font-display text-[40px] leading-[0.95]">
            How this model <span className="italic">works.</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
            The lab uses pair-based spike-timing-dependent plasticity, a teaching model of how the
            order of two spikes changes the strength of a synapse.
          </p>
          <p className="hand mt-4 text-[20px] leading-snug text-ink-2">
            a clean rule for the idea, not a full account of real plasticity
          </p>
        </div>
        <ol className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          {items.map((item, index) => (
            <li key={item.title} className="grid grid-cols-[1.6rem_1fr] gap-x-2">
              <span className="font-display text-[18px] italic text-graphite">{index + 1}.</span>
              <div>
                <h3 className="text-[16px] font-medium">{item.title}</h3>
                <p className="mt-1 text-[14.5px] font-medium leading-relaxed text-ink">{item.plain}</p>
                <div className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{item.body}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-12">
        <div className="rule" aria-hidden="true" />
        <h3 className="mt-6 font-display text-[28px] leading-tight">
          What this model <span className="italic">leaves out.</span>
        </h3>
        <ul className="mt-4 max-w-3xl space-y-2 text-[14.5px] leading-relaxed text-ink-2">
          {LEAVES_OUT.map((line) => (
            <li key={line} className="grid grid-cols-[1rem_1fr] gap-2">
              <span aria-hidden="true">–</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 max-w-3xl text-[14px] leading-relaxed text-graphite">
        <p>
          Bi G, Poo M (1998). Synaptic modifications in cultured hippocampal neurons: dependence on
          spike timing, synaptic strength, and postsynaptic cell type. Journal of Neuroscience 18,
          10464–10472.
        </p>
        <p className="mt-2">
          Song S, Miller KD, Abbott LF (2000). Competitive Hebbian learning through
          spike-timing-dependent synaptic plasticity. Nature Neuroscience 3, 919–926.
        </p>
      </div>
    </section>
  );
}
