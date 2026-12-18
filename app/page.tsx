import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import MistSeam from "@/components/MistSeam";
import WaterSection from "@/components/WaterSection";
import Rooms from "@/components/Rooms";
import Philosophy from "@/components/Philosophy";
import TextBand from "@/components/TextBand";
import Amenities from "@/components/Amenities";
import Gallery from "@/components/Gallery";
import Testimonials from "@/components/Testimonials";
import Location from "@/components/Location";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";
import ScrollMotion from "@/components/ScrollMotion";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <MistSeam />
        <WaterSection />
        <Rooms />
        <Philosophy />
        <TextBand />
        <Amenities />
        <Gallery />
        <Testimonials />
        <Location />
        <CTA />
      </main>
      <Footer />
      <ScrollMotion />
    </>
  );
}
