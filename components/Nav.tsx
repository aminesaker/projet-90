"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Aujourd'hui", icon: "M3 12l9-9 9 9M5 10v10h14V10" },
  { href: "/nutrition", label: "Nutrition", icon: "M4 3v18M4 8h6M10 3v18M20 3c-2 0-3 3-3 7s1 5 3 5m0-12v18" },
  { href: "/seance", label: "Séance", icon: "M6 6v12M18 6v12M2 9h4M18 9h4M6 12h12" },
  { href: "/courses", label: "Courses", icon: "M3 3h2l2 12h11l2-8H6M9 21a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" },
  { href: "/budget", label: "Budget", icon: "M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-panel/95 backdrop-blur border-t border-line">
      <div className="max-w-md mx-auto grid grid-cols-5">
        {TABS.map((t) => {
          const active = t.href === "/" ? path === "/" : path.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] ${
                active ? "text-brand" : "text-white/45"
              }`}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={t.icon} />
              </svg>
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
