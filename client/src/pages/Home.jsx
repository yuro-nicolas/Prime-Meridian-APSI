import { Hero } from "../components/home/Hero";
import { FeaturedListings } from "../components/home/FeaturedListings";
import { ServicesSection } from "../components/home/ServicesSection";
import { IntroSection } from "../components/home/IntroSection";
import { WorkWithUs } from "../components/home/WorkWithUs";

export function Home() {
  return (
    <>
      <Hero />
      <FeaturedListings />
      <ServicesSection />
      <IntroSection />
      <WorkWithUs />
    </>
  );
}
