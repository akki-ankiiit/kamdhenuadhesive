import HeroSection from "@/vani/HeroSection";
import Stats from "@/components/Stats/Stats";
import WhyKC from "@/components/WhyKC/WhyKC";
import Standard from "@/components/Standard/Standard";
import { getCaseStudies } from "@/caseStudies";
import ResourceFolders from "@/components/Resources/ResourceFolders";
import {
  Catalogue,
  Testimonials,
  FAQ,
  Videos,
} from "@/Interactive";
import FloorLayersSection from "@/components/FloorLayers/FloorLayersSection";
import VideoCarousel from "@/components/VideoCarousel/VideoCarousel";
export default function Home() {
  return (
    <>
      <div className="vx">
        <HeroSection />
      </div>
      <Stats />
      <div className="overview">
        <Catalogue />
      </div>
      <Standard />
      <Testimonials />
      <FloorLayersSection />
      <Videos />
      <FAQ />
      <ResourceFolders studies={getCaseStudies()} />
      <WhyKC />
      <VideoCarousel />
    </>
  );
}
