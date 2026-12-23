import { Calculator } from "@/components/Calculator";
import { Chat } from "@/components/Chat";
import { Footer, Header } from "@/components/Chrome";
import { Contact } from "@/components/Contact";
import { Facilities } from "@/components/Facilities";
import { Faq } from "@/components/Faq";
import { FloorPlan } from "@/components/FloorPlan";
import { Intro } from "@/components/Intro";
import { Location } from "@/components/Location";
import { Reveal } from "@/components/Reveal";
import { Rooms } from "@/components/Rooms";
import { Tour } from "@/components/Tour";

export default function Home() {
  return (
    <>
      <Header />
      <main id="isi">
        <Tour />
        <Intro />
        <Rooms />
        <FloorPlan />
        <Facilities />
        <Calculator />
        <Location />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <Chat />
      <Reveal />
    </>
  );
}
