import type { ComponentProps } from "react";
import { ArrowSwap } from "@/components/ui/ArrowSwap";

const TONES = {
  /** On dark backgrounds. */
  dark: "pr-3.5 pl-4 hover:bg-white active:bg-[#e7e5e4]",
  /** On light backgrounds, where white would disappear. */
  light: "px-5 tablet:px-7 hover:bg-midnight hover:text-snow active:bg-deep-teal",
};

type ButtonProps = { tone?: keyof typeof TONES } & (
  (ComponentProps<"a"> & { href: string }) | (ComponentProps<"button"> & { href?: undefined })
);

/** Mint button, or link when given `href`. On hover one arrow slides out and another slides in. */
export function Button({ tone = "dark", children, className = "", ...props }: ButtonProps) {
  const shared = {
    className: `group inline-flex h-[calc(40*var(--u))] cursor-pointer items-center gap-2 rounded-sm bg-mint text-[calc(14*var(--u))] leading-[1.2] font-medium whitespace-nowrap text-coal uppercase transition-colors duration-250 ease-out-soft select-none ${TONES[tone]} ${className}`,
    children: (
      <>
        {children}
        <ArrowSwap />
      </>
    ),
  };
  return props.href === undefined ? (
    <button type="button" {...props} {...shared} />
  ) : (
    <a {...props} {...shared} />
  );
}
