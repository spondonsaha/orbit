type IconProps = { className?: string };

function Svg({ children, className }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className ?? "h-4 w-4"}
    >
      {children}
    </svg>
  );
}

export function ArrowUpRight({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M5 15 15 5M6 5h9v9" />
    </Svg>
  );
}

export function ArrowRight({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M3 10h13M11 5l5 5-5 5" />
    </Svg>
  );
}

export function ArrowDown({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M10 3v13M5 11l5 5 5-5" />
    </Svg>
  );
}

export function ChevronDown({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m4 7 6 6 6-6" />
    </Svg>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M2 6h16M2 14h16" />
    </Svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 4l12 12M16 4 4 16" />
    </Svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m3 10 5 5 9-11" />
    </Svg>
  );
}

export function WhatsAppIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "h-4 w-4"}
    >
      <path d="M20.4 11.7a8.4 8.4 0 0 1-12.4 7.4L3.6 20.4l1.4-4.2a8.4 8.4 0 1 1 15.4-4.5Z" />
      <path d="M9 8.4c.2-.4.5-.4.8-.4h.5c.3 0 .5.1.7.4l.8 1.8c.1.3.1.5-.1.7l-.6.7a6.7 6.7 0 0 0 1.5 1.5l.7-.6c.2-.2.4-.2.7-.1l1.8.8c.3.1.5.4.5.7v.5c0 .3-.2.6-.6.8-.4.2-1 .3-1.6.1a8 8 0 0 1-2.3-1.5 8 8 0 0 1-1.6-2.3c-.3-.7-.4-1.3-.2-1.8Z" />
    </svg>
  );
}

export function MessengerIcon({ className }: IconProps) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" className={className ?? "h-4 w-4"}>
      <path d="M12 0C5.373 0 0 5.003 0 11.184c0 3.514 1.721 6.65 4.405 8.716V24l4.478-2.459c.984.272 2.021.418 3.117.418 6.627 0 12-5.004 12-11.184C24 5.003 18.627 0 12 0zm1.256 14.945-2.855-3.04-5.563 3.04 6.142-6.514 2.914 3.04 5.502-3.04-6.14 6.514z" />
    </svg>
  );
}
