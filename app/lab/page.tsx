import type { Metadata } from "next";
import { Appendix } from "@/components/lab/Appendix";
import { StdpLab } from "@/components/lab/StdpLab";
import { Footer } from "@/components/navigation/Footer";
import { Navbar } from "@/components/navigation/Navbar";

export const metadata: Metadata = {
  title: "The plasticity lab",
  description:
    "Choose the time between two spikes, apply them to a synapse, and watch the weight, the receptors and the spike-timing curve respond.",
};

export default function LabPage() {
  return (
    <>
      <Navbar />
      <main>
        <StdpLab />
        <Appendix />
      </main>
      <Footer />
    </>
  );
}
