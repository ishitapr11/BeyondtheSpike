# Beyond the Spike

An interactive study of **synaptic plasticity**: how the connections between neurons strengthen and weaken. A 3D cutaway of a synapse shows glutamate crossing the cleft and AMPA receptors appearing or disappearing, and a lab lets you choose the timing of two spikes and see the synapse learn. Everything runs in the browser.

## Live demo

**[Open Beyond the Spike](https://YOUR-PROJECT-NAME.vercel.app)**

The lab is at `/lab`, for example `https://YOUR-PROJECT-NAME.vercel.app/lab`.

<!-- To add a screenshot: save an image as docs/screenshot.png in this repository, then delete this line and use: ![Beyond the Spike](docs/screenshot.png) -->

## What it is

- **A landing page** with an animated 3D synapse, a short account of how a synapse learns (a spike arrives, glutamate crosses the cleft, receptors respond, the synapse changes) and the spike-timing curve.
- **A plasticity lab** where you slide the time between two spikes, apply one or ten pairings, and watch the synaptic weight, the AMPA receptors in the 3D scene and the curve respond.
- **An appendix** with the equations, the parameter values, and a section on what the model leaves out.

## Features

- A 3D synapse cutaway that you can turn with the pointer. Glutamate drifts across the cleft, and each pairing plays an animation: a glutamate burst and a flash on each side, in the order you chose, then receptors appear (LTP) or disappear (LTD).
- Spike-timing-dependent plasticity (STDP) with a slider from -80 to +80 ms, four timing presets, and a spike-timing diagram.
- The STDP curve with a marker at your chosen timing. Strengthening is a solid line and weakening is dashed, so the two read without colour.
- Reduced-motion support: with that setting on, the animation is skipped and the receptors change at once.
- No server, database or account.

## The model

Pair-based spike-timing-dependent plasticity. With `dt = t_post - t_pre` in ms:

```
dt > 0 (sending neuron fires first):    dw = +A_plus  * exp(-dt / tau_plus)     strengthens (LTP)
dt < 0 (receiving neuron fires first):  dw = -A_minus * exp( dt / tau_minus)    weakens (LTD)
```

The values are illustrative: `A_plus = 0.05`, `A_minus = 0.055`, `tau_plus = tau_minus = 20 ms`. The weight is held between 0 and 1 after every pairing. The 3D scene shows `round(2 + 12 * weight)` AMPA receptors. The rule is not defined at exactly 0 ms, so the lab uses no change there.

## Built with

- Next.js (App Router), React and TypeScript
- Tailwind CSS
- three.js, for the 3D synapse
- Vitest, for the tests

The dependency list is copied from a project that is known to build, so a few packages (Recharts, Motion, React Three Fiber and Drei) are installed but not used. You can remove them later if you like.

## Run it on your own computer

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The lab is at `http://localhost:3000/lab`.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Make a production build |
| `npm start` | Run the production build |
| `npm test` | Run the tests |
| `npm run typecheck` | Check the TypeScript |
| `npm run lint` | Check the code style |

## Project structure

| Folder or file | What is in it |
|---|---|
| `app/` | The pages (`page.tsx` for the landing page, `lab/page.tsx` for the lab), global styles and the site icon |
| `components/synapse/` | The 3D synapse: `createSynapseScene.ts` builds and animates the scene, and `SynapseScene.tsx` wraps it for React |
| `components/lab/` | The lab (`StdpLab.tsx`), the STDP curve, the spike-timing diagram and the appendix |
| `components/home/` | The animated synapse on the landing page |
| `components/navigation/`, `components/ui/` | Top bar, footer, logo, buttons and the shared ink filters |
| `hooks/` | React hooks for media queries and reduced motion |
| `lib/stdp.ts` | The STDP model: the weight change, the pairings, the receptor count and the curve |
| `tests/` | Tests for the STDP model |

To change how bright the 3D scene looks, edit `AMBIENT_LIGHT` and `KEY_LIGHT` at the top of `components/synapse/createSynapseScene.ts`.

## Design

The page is drawn in one ink on butter-yellow paper, with a paper-grain texture and hand-inked outlines. The colours and fonts are in `app/globals.css`. Two accent colours mark the two outcomes of plasticity, brick red for LTP and ink blue for LTD, and the curve also uses solid and dashed lines so that colour is never the only signal.

## Deploying to Vercel

This is a standard Next.js project. Import the GitHub repository into Vercel, set the **Framework Preset** to **Next.js**, and leave the build command and output directory on their defaults. No environment variables or database are needed.

## Limitations

- The 3D synapse is schematic and not to scale. The numbers and positions of vesicles and receptors are chosen for clarity.
- The model has no calcium and no NMDA receptor dynamics. It describes the outcome of plasticity, not its cause.
- Only pairs of spikes count. Real synapses also respond to bursts, firing rate and patterns of several spikes.
- There are no neurons. The spike times come from the slider.
- The weight is held between hard limits, with no homeostasis or competition between synapses.
- The curve values are illustrative. Real timing windows vary with the synapse type, its location and the conditions.
- The 3D scene has no automated tests.

## References

- Bi G, Poo M (1998). Synaptic modifications in cultured hippocampal neurons: dependence on spike timing, synaptic strength, and postsynaptic cell type. *Journal of Neuroscience* 18, 10464-10472.
- Song S, Miller KD, Abbott LF (2000). Competitive Hebbian learning through spike-timing-dependent synaptic plasticity. *Nature Neuroscience* 3, 919-926.

## Author

Your Name, Your course / department

[Optional: add a line about how the project was built, for example that it was built with help from Claude.]
