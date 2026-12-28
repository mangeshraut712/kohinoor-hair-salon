'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { SALON_INFO } from '@/data/salon';

const LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#instagram', label: 'Instagram' },
  { href: '#location', label: 'Location' },
  { href: '#appointment', label: 'Contact' },
];

export function MastheadNav() {
  const menu = useRef<HTMLDetailsElement>(null);
  const desktopNav = useRef<HTMLElement>(null);
  const closeMenu = () => menu.current?.removeAttribute('open');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const details = menu.current;
      if (e.key === 'Escape' && details?.open && details.contains(document.activeElement)) {
        e.preventDefault();
        details.open = false;
        details.querySelector('summary')?.focus();
      }
    };
    const onPointer = (e: Event) => {
      if (menu.current && !menu.current.contains(e.target as Node)) closeMenu();
    };
    const desktop = window.matchMedia('(min-width: 48rem)');
    const details = menu.current;
    const nav = desktopNav.current;
    if (!details || !nav) return;
    let lastLink: HTMLAnchorElement | null = null;
    // Some engines blur a hidden link before firing the media query event.
    let focused: Element | null = null;
    const onFocus = () => {
      focused = document.activeElement;
      if (focused instanceof HTMLAnchorElement && (nav.contains(focused) || details.contains(focused))) {
        lastLink = focused;
      } else if (focused !== details.querySelector('summary')) {
        lastLink = null;
      }
    };
    const onBlur = (event: FocusEvent) => {
      // A new focus target or a blur while still visible ends the handoff.
      // Keep a hidden nav control only when CSS hid it before the breakpoint event.
      if (event.relatedTarget || !focused || (!details.contains(focused) && !nav.contains(focused))) {
        focused = null;
        return;
      }
      if (focused.getClientRects().length) focused = null;
    };
    const onLayoutChange = () => {
      if (desktop.matches) {
        // A closed panel's links are no longer active, even if CSS hid them during dismissal.
        const restore = details.open ? details.contains(focused) : focused === details.querySelector('summary');
        details.open = false;
        if (!restore) return;
        const links = Array.from(nav.querySelectorAll('a'));
        const target = links.find(link => link.href === lastLink?.href) ?? links[0];
        target?.focus({ preventScroll: true });
      } else if (nav.contains(focused)) {
        details.querySelector('summary')?.focus({ preventScroll: true });
      }
    };
    const onHistoryChange = () => {
      if (!details.open) return;
      const restoreFocus = details.contains(document.activeElement);
      details.open = false;
      if (restoreFocus) details.querySelector('summary')?.focus({ preventScroll: true });
    };
    window.addEventListener('popstate', onHistoryChange);
    onFocus(); // A visitor may have focused the server-rendered menu before hydration.
    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', onBlur);
    desktop.addEventListener('change', onLayoutChange);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    details.dataset.navigationReady = 'true';
    return () => {
      delete details.dataset.navigationReady;
      window.removeEventListener('popstate', onHistoryChange);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('focusout', onBlur);
      desktop.removeEventListener('change', onLayoutChange);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, []);
  return (
    <header className="sticky top-0 z-30 has-[details[open]]:z-50 border-b border-oxblood-line bg-oxblood text-cream on-oxblood">
      <div className="@container mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <a href="#top" className="flex min-w-0 md:min-w-min items-center gap-2.5 font-display text-sm font-bold uppercase leading-tight tracking-wide sm:text-base md:text-lg">
          <Image src="/brand/kohinoor-emblem.webp" alt="" width={40} height={40} className="size-10 shrink-0 rounded-full" preload />
          <span className="sr-only @min-[16rem]:not-sr-only md:min-w-[4em] wrap-anywhere">{SALON_INFO.name}</span>
        </a>
        <nav ref={desktopNav} aria-label="Primary" className="hidden min-w-0 flex-wrap justify-end items-center gap-3 text-sm lg:gap-5 font-semibold md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="underline-offset-4 hover:underline">
              {l.label}
            </a>
          ))}
          <a
            href={SALON_INFO.links.googleDirections}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-solid"
          >
            Get Directions
          </a>
        </nav>
        <details ref={menu} onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
        }} className="relative shrink-0 md:hidden">
          <summary className="cursor-pointer list-none border border-cream px-3 py-2 text-sm font-semibold">
            Menu
          </summary>
          {/* Keep one 2.75rem link, padding and borders visible even above the dock. */}
          <nav
            aria-label="Primary mobile"
            className="absolute right-0 mt-2 flex min-h-[calc(3.75rem+2px)] max-h-[calc(100dvh-8.5rem)] w-48 max-w-[calc(100vw-2rem)] flex-col overflow-y-auto border border-oxblood-line bg-oxblood p-2"
          >
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(event) => {
                  // Only transfer focus when the visitor is navigating this tab.
                  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  closeMenu();
                  const id = l.href.slice(1);
                  requestAnimationFrame(() => {
                    const target = document.getElementById(id);
                    target?.scrollIntoView({ block: 'start' });
                    target?.focus({ preventScroll: true });
                  });
                }}
                className="flex min-h-11 items-center px-3 py-2 text-sm font-semibold hover:bg-oxblood-dark"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
