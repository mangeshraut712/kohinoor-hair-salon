'use client';

import { useEffect, useRef } from 'react';
import { Navigation, Phone, MessageCircle } from 'lucide-react';
import { SALON_INFO } from '@/data/salon';
import { buildTelLink } from '@/lib/whatsapp';

export function MobileActionDock() {
  const tel = buildTelLink(SALON_INFO.phone);
  const dock = useRef<HTMLElement>(null);

  useEffect(() => {
    const actions = dock.current;
    if (!actions) return;
    const desktop = window.matchMedia('(min-width: 48rem)');
    let shortcut: HTMLAnchorElement | null = null;
    const remember = () => {
      const active = document.activeElement;
      shortcut = active instanceof HTMLAnchorElement && actions.contains(active) ? active : null;
    };
    const forget = (event: FocusEvent) => {
      // A breakpoint can hide and blur the shortcut before the media event.
      if (event.relatedTarget || shortcut?.getClientRects().length) shortcut = null;
    };
    const transfer = () => {
      if (!desktop.matches || !shortcut) return;
      const href = shortcut.href;
      shortcut = null;
      const links = document.querySelectorAll<HTMLAnchorElement>('#top a[href]');
      Array.from(links).find(link => link.href === href)?.focus();
    };
    remember();
    document.addEventListener('focusin', remember);
    actions.addEventListener('focusout', forget);
    desktop.addEventListener('change', transfer);
    return () => {
      document.removeEventListener('focusin', remember);
      actions.removeEventListener('focusout', forget);
      desktop.removeEventListener('change', transfer);
    };
  }, []);

  return (
    <nav
      ref={dock}
      aria-label="Quick actions"
      className="on-oxblood fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] grid grid-cols-2 border-t border-oxblood-line bg-oxblood text-cream md:hidden"
    >
      <a
        href={SALON_INFO.links.googleDirections}
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex min-h-14 items-center justify-center gap-2 font-bold"
      >
        <Navigation size={18} aria-hidden="true" /> Directions
      </a>
      {tel ? (
        <a href={tel} className="relative flex min-h-14 items-center justify-center gap-2 border-l border-oxblood-line font-bold">
          <Phone size={18} aria-hidden="true" /> Call
        </a>
      ) : (
        <a href="#appointment" className="relative flex min-h-14 items-center justify-center gap-2 border-l border-oxblood-line font-bold">
          <MessageCircle size={18} aria-hidden="true" /> Message
        </a>
      )}
    </nav>
  );
}
