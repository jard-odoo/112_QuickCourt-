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

export default function Landing() {
  return (
    <div className="bg-black text-[#ececec] min-h-screen relative overflow-hidden flex flex-col">

      {/* Navbar  */}
      <LandingNavbar />

      {/* Hero Section */}
      <section
        className="relative z-10 flex flex-col items-center justify-center
          pb-12 md:pb-16 lg:pb-20
          px-4 sm:px-6 lg:px-8 xl:px-12
          max-w-screen-2xl mx-auto w-full"
        style={{ willChange: 'transform' }}
      >
        {/* background veil */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <DarkVeil />
        </div>

        {/* Hero Content */}
        <div
          className="relative z-10 text-center max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto
          pt-16 md:pt-24 lg:pt-32
          mb-0"
        >
          <h1
            className="text-5xl md:text-7xl lg:text-8xl font-extrabold
            bg-gradient-to-br from-white via-gray-300 to-gray-500
            bg-clip-text text-transparent drop-shadow-lg leading-snug mb-0"
          >
            Book Your Games <br />
            at <Cover>QuickCourt</Cover>
          </h1>

          <p
            className="text-lg md:text-xl pt-2 lg:text-2xl text-gray-300 max-w-2xl lg:max-w-3xl mx-auto mb-6"
          >
             Find, book, and play at the best sports venues near you  <br />
    from <span className="font-semibold text-white">badminton courts</span> to <span className="font-semibold text-white">turf grounds</span>.  
    Join matches, meet players, and make every game count. </p>

          {/* CTA Button */}
          <div className="relative z-50 isolate">
            <button
              type="button"
              className="
                px-8 py-3 rounded-full 
                bg-gray-800 text-white text-lg font-semibold 
                shadow-lg
                transition-transform duration-300 ease-in-out
                transform
                hover:bg-gray-700 hover:text-white
                hover:-translate-y-1 hover:scale-105
                focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-75
                cursor-pointer
              "
            >
              Get Started for Free
            </button>
          </div>
        </div>
      </section>

      {/* Scroll screenshot  */}
      {/* <main
        className="relative z-10 flex-grow flex flex-col items-center justify-center
          px-4 sm:px-6 lg:px-8 xl:px-12
          pt-8 md:pt-10 lg:pt-12 pb-0
          max-w-screen-2xl mx-auto w-full"
        style={{ willChange: 'transform' }}
      >
        <div className="w-full max-w-6xl mx-auto">
          <ContainerScroll
            titleComponent={
              <h2 className="text-4xl lg:text-5xl font-semibold text-black dark:text-white text-center mb-8">
                Unleash the power of <br />
                <span className="text-4xl md:text-[6rem] lg:text-[7rem] font-bold mt-1 leading-none">
                  Scroll Animations
                </span>
              </h2>
            }
          >
            <img
              src="https://imgs.search.brave.com/KsR0EbRnSjP-rDwegNdN9J-qQNGFpMsV_x0nT0Q8AgI/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjYXQuY29t/L3cvZnVsbC9kL2Qv/Mi81ODE4NTAwLTM4/NDB4MTkyMC1kZXNr/dG9wLWR1YWwtc2Ny/ZWVuLWxhcHRvcC1i/YWNrZ3JvdW5kLWlt/YWdlLmpwZw"
              alt="hero"
              className="mx-auto rounded-xl object-cover aspect-video border border-white/10 shadow-xl overflow-hidden w-full h-auto max-w-full"
              draggable={false}
            />
          </ContainerScroll>
        </div>
      </main> */}

      {/* Banto grid 1  */}
      <div className="mt-20 mb-4 px-4 sm:px-6 lg:px-8 xl:px-12 max-w-screen-2xl mx-auto">
        <SplitText
          text="Discover What Makes QuickCourt Awesome!"
          className="text-6xl font-bold text-center mb-4"
          delay={100}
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

      <div className="mb-20 px-4 sm:px-6 lg:px-8 xl:px-12 max-w-screen-2xl mx-auto">
        <MagicBento
          textAutoHide={true}
          enableStars={true}
          enableSpotlight={true}
          enableBorderGlow={true}
          enableTilt={true}
          enableMagnetism={true}
          clickEffect={true}
          spotlightRadius={350}
          particleCount={12}
          glowColor="215, 215, 0"
        />
      </div>

      {/* Canvas Reveal Cards 3 */}
      <section className="relative z-10 w-full h-screen overflow-hidden" style={{ willChange: 'transform' }}>
        <CanvasRevealCards />
      </section>

      {/* Why choose us */}

      <div className="mt-20 mb-4 px-4 sm:px-6 lg:px-8 xl:px-12 max-w-screen-2xl mx-auto">
        <SplitText
          text="Why Choose Us?"
          className="text-6xl font-bold text-center mb-4"
          delay={100}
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

      <div className="mb-20 px-4 sm:px-6 lg:px-8 xl:px-12 max-w-screen-2xl mx-auto">
        <FeaturesSection />
      </div>

      {/* Meet the Team */}

      <div className="mt-20 mb-4 px-4 sm:px-6 lg:px-8 xl:px-12 max-w-screen-2xl mx-auto">
        <SplitText
          text="Meet The Team"
          className="text-6xl font-bold text-center mb-4"
          delay={100}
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

      
      <section className="relative z-10 py-20 px-4 sm:px-6 lg:px-16 bg-gradient-to-b from-black via-[#0a0a0a] to-[#111]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {cardData.map((card, idx) => (
              <div key={idx} className="flex h-full">
                <ThreeDCard {...card} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}

      <footer className="w-full bg-gradient-to-t from-[#0a0a0a] via-black to-transparent text-neutral-300 py-10 px-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between space-y-6 md:space-y-0">
          
          <div className="text-center md:text-left">
            <h3 className="text-xl font-semibold text-white">Team Name </h3>
            <p className="text-sm mt-1 text-neutral-400">
              Built with passion at Hackathons — © {new Date().getFullYear()}
            </p>
          </div>

         
          <div className="flex space-x-6 text-sm">
            <a
              href="https://github.com/Tushardesaiii"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition duration-200"
            >
              GitHub
            </a>
            <a
              href="mailto:hello@teamwarp.dev"
              className="hover:text-white transition duration-200"
            >
              Contact
            </a>
            <a
              href="#"
              className="hover:text-white transition duration-200"
            >
              Privacy
            </a>
          </div>
        </div>

        
        <div className="mt-8 text-center text-xs text-neutral-500">
          Designed using React, Tailwind, and a touch of Libraries
        </div>
      </footer>

    </div>
  );
}
