import { Faq } from "./Faq";
import { FlatFee } from "./FlatFee";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { Representatives } from "./Representatives";
import { TwoLanguages } from "./TwoLanguages";

export function Landing() {
  return (
    <main id="content">
      <Hero />
      <HowItWorks />
      <FlatFee />
      <Representatives />
      <TwoLanguages />
      <Faq />
    </main>
  );
}
