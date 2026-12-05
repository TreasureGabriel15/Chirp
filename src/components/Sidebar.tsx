"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, BookText, Languages, MessageCircle, Settings, User } from "lucide-react";
import Logo from "./Logo";

const TOP = [
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/translate", label: "Translate", icon: Languages },
  { href: "/dictionary", label: "Dictionary", icon: BookText },
  { href: "/learn", label: "Reference", icon: BookOpen },
];
const BOTTOM = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];
// Settings is reachable from the Profile page on mobile
const MOBILE = [...TOP, BOTTOM[0]];

export default function Sidebar() {
  const path = usePathname();
  const isActive = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col overflow-y-auto border-r border-line bg-surface px-4 py-6 md:flex">
        <Logo className="px-2" />
        <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
          {TOP.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors ${isActive(href) ? "bg-brand text-brand-ink" : "text-muted hover:bg-raised hover:text-ink"}`}>
              <Icon size={19} />{label}
            </Link>
          ))}
          <div className="mt-5 flex flex-col gap-1 border-t border-line pt-4">
            {BOTTOM.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors ${isActive(href) ? "bg-brand text-brand-ink" : "text-muted hover:bg-raised hover:text-ink"}`}>
                <Icon size={19} />{label}
              </Link>
            ))}
          </div>
        </nav>
      </aside>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-line bg-surface/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Main">
        {MOBILE.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive(href) ? "text-ink" : "text-muted"}`}>
            <span className={`grid h-7 w-12 place-items-center rounded-full ${isActive(href) ? "bg-brand text-brand-ink" : ""}`}><Icon size={18} /></span>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
