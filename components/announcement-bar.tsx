"use client";

import { useEffect, useState } from "react";

export function AnnouncementBar({ messages }: { messages: string[] }) {
  const [i, setI] = useState(0);
  const list = messages.filter(Boolean);

  useEffect(() => {
    if (list.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % list.length), 4000);
    return () => clearInterval(t);
  }, [list.length]);

  if (!list.length) return null;
  return (
    <div className="relative h-9 overflow-hidden bg-forest-deep text-ivory/90" aria-live="polite">
      {list.map((m, n) => (
        <p
          key={`${n}-${m}`}
          className={`absolute inset-0 grid place-items-center px-4 text-center text-[0.75rem] tracking-wide transition-all duration-500 ${
            n === i % list.length ? "translate-y-0 opacity-100" : n === (i - 1 + list.length) % list.length ? "-translate-y-full opacity-0" : "translate-y-full opacity-0"
          }`}
          aria-hidden={n !== i % list.length}
        >
          {m}
        </p>
      ))}
    </div>
  );
}
