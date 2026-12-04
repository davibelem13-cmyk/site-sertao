import React from "react";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
}

export function BrandLogo({ variant = "dark", size = "md" }: BrandLogoProps) {
  const textColor = variant === "light" ? "text-white" : "text-[#193226]";
  const accentColor = variant === "light" ? "#E8DFD1" : "#193226";
  const orangeColor = "#E45A24";

  const iconDim = size === "sm" ? 28 : size === "lg" ? 40 : 34;
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="8"
          stroke={accentColor}
          strokeWidth="2.2"
        />
        <path
          d="M11 28V17L20 10L29 17V28"
          stroke={accentColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 28V21H24V28"
          stroke={accentColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="29.5" cy="10.5" r="3" fill={orangeColor} />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-[0.14em] ${textSize} ${textColor}`}
        >
          SERTÃO
        </span>
        <span
          className={`text-[9px] uppercase tracking-[0.22em] font-semibold mt-0.5 ${
            variant === "light" ? "text-[#E8DFD1]/80" : "text-[#555C57]"
          }`}
        >
          Construção & Casa
        </span>
      </span>
    </span>
  );
}
