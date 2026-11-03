import { Hero } from "../components/home/Hero";
import { FeaturedListings } from "../components/home/FeaturedListings";
import { Services } from "../components/home/Services";
import { WhyChooseUs } from "../components/home/WhyChooseUs";
import { Process } from "../components/home/Process";
import { BrokerTeaser } from "../components/home/BrokerTeaser";
import { ContactCta } from "../components/home/ContactCta";

export function Home() {
  return (
    <>
      <Hero />
      <FeaturedListings />
      <Services />
      <WhyChooseUs />
      <Process />
      <BrokerTeaser />
      <ContactCta />
    </>
  );
}
