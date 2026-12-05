import type { SVGProps } from 'react';

export interface NaraMascotIconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number | string;
}

export function NaraMascotIcon({
  size = 24,
  strokeWidth = 1.9,
  className,
  ...props
}: NaraMascotIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Twin sprout leaves matching the NARA mascot crest */}
      <path d="M12 7.2c-.6-2.5-2.5-4-4.8-3.8.4 2.2 2.2 3.7 4.8 3.8Z" />
      <path d="M12 7.2c.6-2.5 2.5-4 4.8-3.8-.4 2.2-2.2 3.7-4.8 3.8Z" />
      {/* Rounded visor head */}
      <rect x="5" y="7.4" width="14" height="12.8" rx="4.8" />
      {/* Side headphone earcups */}
      <path d="M5 11.2H3.6A1.6 1.6 0 0 0 2 12.8v2.2a1.6 1.6 0 0 0 1.6 1.6H5" />
      <path d="M19 11.2h1.4A1.6 1.6 0 0 1 22 12.8v2.2a1.6 1.6 0 0 1-1.6 1.6H19" />
      {/* Expressive happy arched eyes and gentle smile */}
      <path d="M8.3 13.4c.4-1.1 2.1-1.1 2.5 0" />
      <path d="M13.2 13.4c.4-1.1 2.1-1.1 2.5 0" />
      <path d="M10.5 16.2c.8.8 2.2.8 3 0" />
    </svg>
  );
}
