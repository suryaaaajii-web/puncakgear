import React from "react";

export function Logo({
  variant = "dark",
  size = "md",
}: {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "sm" ? 28 : size === "lg" ? 40 : 34;
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill={variant === "light" ? "#FFFFFF" : "#0F4C5C"}
        />
        {/* Radar / Tracking Arc */}
        <path
          d="M11 21C11 15.477 15.477 11 21 11C24.5 11 27.58 12.798 29.37 15.52"
          stroke={variant === "light" ? "#0F4C5C" : "#94D2BD"}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Report Pin + Checkmark */}
        <path
          d="M20 14C16.686 14 14 16.686 14 20C14 24.4 20 30.5 20 30.5C20 30.5 26 24.4 26 20C26 16.686 23.314 14 20 14Z"
          fill={variant === "light" ? "#0F4C5C" : "#FFFFFF"}
        />
        <circle cx="20" cy="20" r="3" fill="#EA580C" />
        {/* Signal Dot */}
        <circle cx="30" cy="11" r="3" fill="#EA580C" />
      </svg>
      <span className={`font-extrabold tracking-tight ${textSize}`}>
        <span className={variant === "light" ? "text-white" : "text-[#0F4C5C]"}>
          Repor
        </span>
        <span className="text-[#EA580C]">Track</span>
      </span>
    </span>
  );
}
