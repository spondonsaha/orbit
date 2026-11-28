import { MessengerIcon, WhatsAppIcon } from "@/components/ui/icons";
import { CHAT_LINKS } from "@/lib/site-data";

const channels = [
  {
    label: "Message us on WhatsApp",
    shortLabel: "WhatsApp",
    href: CHAT_LINKS.whatsapp,
    className: "bg-[#25D366] hover:bg-[#20BE5C]",
    Icon: WhatsAppIcon,
  },
  {
    label: "Message us on Messenger",
    shortLabel: "Messenger",
    href: CHAT_LINKS.messenger,
    className: "bg-[#006AFF] hover:bg-[#0057CC]",
    Icon: MessengerIcon,
  },
];

export function ChatButtons() {
  return (
    <div className="fixed bottom-5 right-3 z-[55] flex flex-col gap-2 sm:bottom-6 sm:right-6 sm:gap-3" aria-label="Direct messaging">
      {channels.map(({ label, shortLabel, href, className, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="group relative inline-flex h-11 w-11 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 sm:h-12 sm:w-12"
        >
          <span className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors sm:h-12 sm:w-12 ${className}`}>
            <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-button bg-navy px-3 py-2 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
            {shortLabel}
          </span>
        </a>
      ))}
    </div>
  );
}
