import LandingNavbar from "../Ui/LandingNavbar";
import DarkVeil from "../Ui/DarkVeil";
import { Cover } from "../Ui/cover";
import { ContainerScroll } from "../Ui/container-scroll-animation";
import MagicBento from "../Ui/MagicBento";
import { CanvasRevealEffect } from "../Ui/canvas-reveal-effect";
import SplitText from "../Ui/SplitText";
import { CanvasRevealCards } from "../Ui/CanvasRevealCards";
import ThreeDCard from "../Ui/ThreeDCardDemo";
import FeaturesSection from "../Ui/FeaturesSection";

export default function Documentation() {
  return (
    <div className="bg-black min-h-screen flex flex-col text-white">
      {/* HEADER */}
      <header className="px-8 py-5 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-md">
        <div className="max-w-6xl mx-auto text-2xl font-bold">
          📄 Documentation
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-grow px-6 md:px-10 py-10 max-w-6xl mx-auto w-full space-y-10">
        <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-6 shadow-lg space-y-10">
          {/* Keep your custom UI components inside glass wrapper */}
          <LandingNavbar />
          <DarkVeil />
          <Cover />
          <ContainerScroll />
          <MagicBento />
          <CanvasRevealEffect />
          <SplitText />
          <CanvasRevealCards />
          <ThreeDCard />
          <FeaturesSection />
        </div>
      </main>

      {/* FOOTER */}
      <footer className="px-6 py-4 bg-white/10 backdrop-blur-lg border-t border-white/20 text-center text-gray-400 text-sm">
        © {new Date().getFullYear()} QuickCourt. All rights reserved.
      </footer>
    </div>
  );
}
