import LandingNavbar from "../Ui/LandingNavbar";
import DarkVeil from '../Ui/DarkVeil';
import { Cover } from "../Ui/cover";
import { ContainerScroll } from "../Ui/container-scroll-animation";
import MagicBento from '../Ui/MagicBento';
import { CanvasRevealEffect } from "../Ui/canvas-reveal-effect";
import SplitText from "../Ui/SplitText";
import { CanvasRevealCards } from "../Ui/CanvasRevealCards";
import ThreeDCard from "../Ui/ThreeDCardDemo";
import FeaturesSection from "../Ui/FeaturesSection";

const handleAnimationComplete = () => {
  console.log('All letters have animated!');
};

const cardData = [
  {
    title: "Jinay Patel",
    description: "The Ops & Reaseach scout with knowledge of Frontend",
    image: "https://res.cloudinary.com/dciodsfb8/image/upload/v1753947141/jinay_deuhnn.jpg",
    linkUrl: "https://www.linkedin.com/in/jinay-patel-a1ba412b6",
    buttonText: "Linkdin",
    linkText: "Click here",
  },
  {
    title: "Tushar Desai",
    description: "Backend Wizard Who's also Landing Page Enthusiast",
    image: "https://res.cloudinary.com/dciodsfb8/image/upload/v1753947159/tushar_tfqz4v.jpg",
    linkUrl: "https://www.linkedin.com/in/imtushardesai/",
    buttonText: "LinkedIn",
    linkText: "Click here",
  },
  {
    title: "Bhavya Shah",
    description: "The Frontend Guy With Skills Serving the Team",
    image: "https://res.cloudinary.com/dciodsfb8/image/upload/v1753947123/bhavya_kpoacz.jpg",
    linkUrl: "https://www.linkedin.com/in/bhavya-shah-702459289/",
    buttonText: "LinkedIn",
    linkText: "Click here",
  },
];

export default function Documentaion() {
  return (
    <div className="bg-black text-[#ececec] min-h-screen relative overflow-hidden flex flex-col">

      {/* Navbar  */}
      <LandingNavbar />

      {/* Heading */}
      <div className="mt-20 mb-4 px-4 sm:px-6 lg:px-8 xl:px-12 max-w-screen-2xl mx-auto">
        <SplitText
          text="Hello, see all the docs"
          className="text-6xl font-bold text-center mb-4"
          delay={25}
          duration={0.2}
          ease="power3.out"
          splitType="chars"
          from={{ opacity: 0, y: 40 }}
          to={{ opacity: 1, y: 0 }}
          threshold={0.1}
          rootMargin="-100px"
          textAlign="center"
          onLetterAnimationComplete={handleAnimationComplete}
        />
      </div>

   </div>
  );
}
