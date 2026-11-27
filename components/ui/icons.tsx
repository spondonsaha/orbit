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
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" className={className ?? "h-4 w-4"}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403a6.704 6.704 0 0 1-3.411-.933l-.245-.145-1.981.518.528-1.931-.16-.199a6.69 6.69 0 0 1-1.028-3.573c0-3.699 3.01-6.708 6.708-6.708 1.793 0 3.479.699 4.749 1.969a6.673 6.673 0 0 1 1.967 4.748c0 3.7-3.009 6.708-6.707 6.708" />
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
