import Link from 'next/link';
import { MapPin, Phone, Clock } from 'lucide-react';
import { DEALERSHIP_CONFIG } from '@/config/dealership';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {/* Slim Jet-Black Utility Bar */}
      <div className="bg-[#0A0A0A] text-zinc-200 text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <a
              href={DEALERSHIP_CONFIG.address.googleMapsQueryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-zinc-200 hover:text-white transition-colors"
            >
              <MapPin
                className="h-3.5 w-3.5 text-[#C4161C] shrink-0"
                aria-hidden="true"
              />
              <span>12361 Industrial Rd, Surrey, BC V3V 3S4</span>
            </a>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-zinc-400 tabular-nums">
              <Clock
                className="h-3.5 w-3.5 text-[#C4161C] shrink-0"
                aria-hidden="true"
              />
              <span>Mon–Fri 9:00 AM – 6:00 PM • Sat Closed • Sun By Appointment</span>
            </span>
          </div>

          <a
            href={DEALERSHIP_CONFIG.phone.href}
            className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-zinc-200 transition-colors tabular-nums"
          >
            <Phone
              className="h-3.5 w-3.5 text-[#C4161C] shrink-0"
              aria-hidden="true"
            />
            <span>{DEALERSHIP_CONFIG.phone.display}</span>
          </a>
        </div>
      </div>

      {/* Main Pure-White Dealership Navbar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 lg:px-8">
        {/* Left: Official Horizontal Dealership Logo */}
        <Link
          href="/"
          aria-label={`${DEALERSHIP_CONFIG.brandName} — Home`}
          className="group inline-flex shrink-0 items-center no-underline"
        >
          <img
            src={DEALERSHIP_CONFIG.logoHorizontalPath}
            alt={DEALERSHIP_CONFIG.brandName}
            width={861}
            height={256}
            className="h-8 w-auto transition-opacity duration-200 group-hover:opacity-90 sm:h-11 lg:h-12"
          />
        </Link>

        {/* Center: Clean Tracked Uppercase Navigation */}
        <nav aria-label="Primary" className="flex items-center">
          <ul className="flex items-center gap-0.5 sm:gap-2 md:gap-7">
            <li>
              <Link
                href="/inventory"
                className="relative inline-flex min-h-10 items-center whitespace-nowrap px-2 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#18181B] transition-colors hover:text-[#C4161C] after:absolute after:inset-x-2 after:bottom-1 after:h-0.5 after:scale-x-0 after:bg-[#C4161C] after:transition-transform hover:after:scale-x-100 sm:px-2.5 sm:text-xs sm:tracking-[0.12em] sm:after:inset-x-2.5"
              >
                Inventory
              </Link>
            </li>
            <li className="hidden sm:block">
              <Link
                href="/#about"
                className="relative inline-flex min-h-10 items-center whitespace-nowrap px-2.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#18181B] transition-colors hover:text-[#C4161C] after:absolute after:inset-x-2.5 after:bottom-1 after:h-0.5 after:scale-x-0 after:bg-[#C4161C] after:transition-transform hover:after:scale-x-100"
              >
                About
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="relative inline-flex min-h-10 items-center whitespace-nowrap px-2 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#18181B] transition-colors hover:text-[#C4161C] after:absolute after:inset-x-2 after:bottom-1 after:h-0.5 after:scale-x-0 after:bg-[#C4161C] after:transition-transform hover:after:scale-x-100 sm:px-2.5 sm:text-xs sm:tracking-[0.12em] sm:after:inset-x-2.5"
              >
                <span className="sm:hidden">Contact</span>
                <span className="hidden sm:inline">Contact &amp; Hours</span>
              </Link>
            </li>
          </ul>
        </nav>

        {/* Right: Authoritative Crimson CTA */}
        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/contact"
            className="hidden sm:inline-flex min-h-10 items-center justify-center rounded-md bg-[#C4161C] px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#9E1116]"
          >
            Book Viewing
          </Link>
          <a
            href={DEALERSHIP_CONFIG.phone.href}
            aria-label={`Call ${DEALERSHIP_CONFIG.brandName} at ${DEALERSHIP_CONFIG.phone.display}`}
            className="inline-flex sm:hidden min-h-10 items-center justify-center gap-1.5 rounded-md bg-[#C4161C] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:bg-[#9E1116]"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Call</span>
          </a>
        </div>
      </div>
    </header>
  );
}
