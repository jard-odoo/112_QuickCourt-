"use client";
import React from "react";
import { CardBody, CardContainer, CardItem } from "../Ui/3d-card";

export default function ThreeDCard({
  title,
  description,
  image,
  linkText = "Try now →",
  linkUrl = "#",
  buttonText = "Sign up",
  onButtonClick,
}) {
  return (
    <CardContainer className="w-full h-full">
      <CardBody className="w-full h-full min-h-[420px] flex flex-col bg-gray-50 relative group/card dark:hover:shadow-2xl dark:hover:shadow-emerald-500/[0.1] dark:bg-[#191919] dark:border-white/[0.2] border-black/[0.1] rounded-2xl p-6 border shadow-[0_4px_32px_0_rgba(0,0,0,.22)] transition-transform duration-300 hover:scale-105">
        <div className="flex flex-col flex-grow">
          <CardItem
            translateZ="50"
            className="text-xl font-bold text-neutral-600 dark:text-white"
          >
            {title}
          </CardItem>
          <CardItem
            as="p"
            translateZ="60"
            className="text-neutral-500 text-sm max-w-sm mt-2 dark:text-neutral-300"
          >
            {description}
          </CardItem>
          <CardItem translateZ="100" className="w-full mt-4 flex-shrink-0">
            <div className="w-full aspect-[4/5] rounded-xl overflow-hidden bg-neutral-800">
              <img
                src={image}
                alt={title}
                className="w-full h-full object-cover"
                loading="lazy"
                style={{ display: "block" }}
              />
            </div>
          </CardItem>
        </div>
        <div className="flex justify-between items-center mt-8">
          <CardItem
            translateZ={20}
            as="a"
            href={linkUrl}
            target="_blank"
            className="px-4 py-2 rounded-xl text-xs font-normal dark:text-white"
          >
            {linkText}
          </CardItem>
          <CardItem
            translateZ={20}
            as="button"
            onClick={onButtonClick}
            className="px-4 py-2 rounded-xl bg-black dark:bg-white dark:text-black text-white text-xs font-bold"
          >
            {buttonText}
          </CardItem>
        </div>
      </CardBody>
    </CardContainer>
  );
}
