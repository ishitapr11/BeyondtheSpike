import type { Metadata, Viewport } from "next";
import { Caveat, IBM_Plex_Mono, Instrument_Serif, Newsreader } from "next/font/google";
import { InkFilters } from "@/components/ui/InkFilters";
import "./globals.css";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

const hand = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Beyond the Spike · How synapses learn",
    template: "%s · Beyond the Spike",
  },
  description:
    "An interactive study of synaptic plasticity. See how timing between spikes strengthens or weakens a synapse (LTP and LTD) in a 3D cutaway and a spike-timing-dependent plasticity lab.",
  applicationName: "Beyond the Spike",
};

export const viewport: Viewport = {
  themeColor: "#fff4b8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${serif.variable} ${hand.variable} ${mono.variable}`}
    >
      <body className="min-h-screen bg-paper text-ink antialiased">
        <InkFilters />
        {children}
      </body>
    </html>
  );
}
