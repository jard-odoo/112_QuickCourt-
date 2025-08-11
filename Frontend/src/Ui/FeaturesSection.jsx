"use client";

import { cn } from "../lib/utils";
import {
  IconBallTennis,
  IconClockBolt,
  IconCurrencyDollar,
  IconCloud,
  IconUsersGroup,
  IconHelp,
  IconHeartHandshake,
  IconSparkles,
} from "@tabler/icons-react";


export default function FeaturesSection() {
  const features = [
    {
      title: "Built for Sports Lovers",
    description:
      "Designed for players, organizers, and facility owners to connect effortlessly.",
    icon: <IconBallTennis size={32} />,
  },
  {
    title: "Book in Seconds",
    description:
      "Find your court, pick a time, confirm instantly. No calls, no waiting.",
    icon: <IconClockBolt size={32} />,
  },
  {
    title: "Best Value Pricing",
    description:
      "Transparent hourly rates with no hidden fees — just pure game time.",
    icon: <IconCurrencyDollar size={32} />,
  },
  {
    title: "Always Available",
    description:
      "Check real-time availability and book anytime, anywhere.",
    icon: <IconCloud size={32} />,
  },
  {
    title: "For Players & Owners",
    description:
      "Players book courts, owners manage bookings — all in one platform.",
    icon: <IconUsersGroup size={32} />,
  },
  {
    title: "24/7 Support",
    description:
      "Need help? Our team (and smart AI assistants) are always on standby.",
    icon: <IconHelp size={32} />,
  },
  {
    title: "Matchmaking Feature",
    description:
      "Find other players for your game or join existing matches nearby.",
    icon: <IconHeartHandshake size={32} />,
  },
  {
    title: "And Much More",
    description:
      "From reviews to community events — QuickCourt is built for the love of sports.",
    icon: <IconSparkles size={32} />,
    },
  ];

  return (
    <section className="bg-black py-24 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 relative z-10">
          {features.map((feature, index) => (
            <Feature key={feature.title} {...feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Feature({ title, description, icon, index }) {
  return (
    <div
      className={cn(
        "flex flex-col lg:border-r py-10 relative group/feature dark:border-neutral-800",
        (index === 0 || index === 4) && "lg:border-l dark:border-neutral-800",
        index < 4 && "lg:border-b dark:border-neutral-800"
      )}
    >
      {index < 4 ? (
        <div className="opacity-0 group-hover/feature:opacity-100 transition duration-200 absolute inset-0 h-full w-full bg-gradient-to-t from-neutral-100 dark:from-neutral-800 to-transparent pointer-events-none" />
      ) : (
        <div className="opacity-0 group-hover/feature:opacity-100 transition duration-200 absolute inset-0 h-full w-full bg-gradient-to-b from-neutral-100 dark:from-neutral-800 to-transparent pointer-events-none" />
      )}

      <div className="mb-4 relative z-10 px-10 text-neutral-600 dark:text-neutral-400">
        {icon}
      </div>
      <div className="text-lg font-bold mb-2 relative z-10 px-10">
        <div className="absolute left-0 inset-y-0 h-6 group-hover/feature:h-8 w-1 rounded-tr-full rounded-br-full bg-neutral-300 dark:bg-neutral-700 group-hover/feature:bg-yellow-500 transition-all duration-200 origin-center" />
        <span className="group-hover/feature:translate-x-2 transition duration-200 inline-block text-neutral-100">
          {title}
        </span>
      </div>
      <p className="text-sm text-neutral-400 max-w-xs relative z-10 px-10">
        {description}
      </p>
    </div>
  );
}
