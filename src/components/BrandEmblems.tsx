import type { QuickSearchMake } from '@/config/makes';

interface BrandEmblemProps {
  make: QuickSearchMake;
  decorative?: boolean;
  className?: string;
}

/**
 * Clean, uniform geometric SVG emblems & wordmarks (96x44 viewBox) for
 * the 19 featured makes in Saif Canada Auto's Quick Search by Make bar.
 * Uses `currentColor` for seamless monochrome-to-crimson hover transitions.
 */
export function BrandEmblem({
  make,
  decorative = false,
  className = 'h-9 w-20',
}: BrandEmblemProps) {
  const a11yProps = decorative
    ? { 'aria-hidden': true as const, focusable: false }
    : { role: 'img' as const, 'aria-label': `${make} logo` };

  const titleEl = decorative ? null : <title>{make} logo</title>;

  switch (make) {
    case 'Mitsubishi':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Iconic three-diamond emblem */}
          <polygon points="48,4 54.5,15.5 48,27 41.5,15.5" fill="currentColor" />
          <polygon points="48,27 34.5,27 28,38.5 41.5,38.5" fill="currentColor" />
          <polygon points="48,27 61.5,27 68,38.5 54.5,38.5" fill="currentColor" />
        </svg>
      );

    case 'Chevrolet':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Precision bowtie */}
          <path
            d="M14 27L21 17H39V12H57V17H82L75 27H57V32H39V27H14Z"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinejoin="miter"
          />
          <path
            d="M21.5 23.5L25 19.5H41.5V15.5H54.5V19.5H74.5L71 23.5H54.5V28.5H41.5V23.5H21.5Z"
            fill="currentColor"
            fillOpacity="0.16"
          />
        </svg>
      );

    case 'Volkswagen':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          <circle cx="48" cy="22" r="18" stroke="currentColor" strokeWidth="2.4" />
          <path
            d="M36 9.5L45.5 28L48 22.8L50.5 28L60 9.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M41.5 7.5L48 20L54.5 7.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M33 17L42 35.5M63 17L54 35.5"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Nissan':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Modern minimalist split-circle badge */}
          <path
            d="M33 15.5A16.5 16.5 0 0 1 63 15.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M63 28.5A16.5 16.5 0 0 1 33 28.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <text
            x="48"
            y="25.5"
            textAnchor="middle"
            fill="currentColor"
            fontSize="10.5"
            fontWeight="700"
            letterSpacing="3"
            fontFamily="system-ui, sans-serif"
          >
            NISSAN
          </text>
        </svg>
      );

    case 'Toyota':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Iconic three interlocking ovals */}
          <ellipse cx="48" cy="22" rx="24" ry="15.5" stroke="currentColor" strokeWidth="2.4" />
          <ellipse cx="48" cy="22" rx="6.5" ry="14" stroke="currentColor" strokeWidth="2.2" />
          <ellipse cx="48" cy="14.5" rx="15.5" ry="5.5" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      );

    case 'GMC':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          <text
            x="48"
            y="29.5"
            textAnchor="middle"
            fill="currentColor"
            fontSize="23"
            fontWeight="900"
            letterSpacing="3.5"
            fontFamily="system-ui, sans-serif"
          >
            GMC
          </text>
        </svg>
      );

    case 'Ford':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          <ellipse cx="48" cy="22" rx="34" ry="14.5" stroke="currentColor" strokeWidth="2.3" />
          <ellipse
            cx="48"
            cy="22"
            rx="30.5"
            ry="11.2"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.55"
          />
          <text
            x="48"
            y="27"
            textAnchor="middle"
            fill="currentColor"
            fontSize="16"
            fontWeight="700"
            fontStyle="italic"
            letterSpacing="1"
            fontFamily="Georgia, serif"
          >
            Ford
          </text>
        </svg>
      );

    case 'Honda':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Sculpted H inside rounded trapezoid */}
          <path
            d="M32 8H64C67.5 8 69.5 10.5 69 14L66.5 31C66 34.5 63.2 37 59.8 37H36.2C32.8 37 30 34.5 29.5 31L27 14C26.5 10.5 28.5 8 32 8Z"
            stroke="currentColor"
            strokeWidth="2.4"
          />
          <path
            d="M37 12L39.2 33M59 12L56.8 33M38.5 24.5C43 23.2 53 23.2 57.5 24.5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Ram':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          <path
            d="M16 11H80L76 33H20L16 11Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.4"
          />
          <text
            x="48"
            y="28.5"
            textAnchor="middle"
            fill="currentColor"
            fontSize="20"
            fontWeight="900"
            letterSpacing="4.5"
            fontFamily="system-ui, sans-serif"
          >
            RAM
          </text>
        </svg>
      );

    case 'Dodge':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          <text
            x="38"
            y="27"
            textAnchor="middle"
            fill="currentColor"
            fontSize="14.5"
            fontWeight="900"
            letterSpacing="1.8"
            fontFamily="system-ui, sans-serif"
          >
            DODGE
          </text>
          {/* Twin performance slant stripes */}
          <polygon points="73,30 79,14 83.5,14 77.5,30" fill="currentColor" />
          <polygon points="81,30 87,14 91.5,14 85.5,30" fill="currentColor" />
        </svg>
      );

    case 'Jeep':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          <text
            x="48"
            y="29"
            textAnchor="middle"
            fill="currentColor"
            fontSize="23"
            fontWeight="800"
            letterSpacing="1.5"
            fontFamily="system-ui, sans-serif"
          >
            Jeep
          </text>
        </svg>
      );

    case 'Subaru':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Iconic oval with 6-star Pleiades cluster */}
          <ellipse cx="48" cy="22" rx="31" ry="15" stroke="currentColor" strokeWidth="2.3" />
          {/* Primary star */}
          <path
            d="M35 13L36.8 19.2L43 21L36.8 22.8L35 29L33.2 22.8L27 21L33.2 19.2Z"
            fill="currentColor"
          />
          {/* Five companion stars */}
          <path d="M51 12L52 15L55 16L52 17L51 20L50 17L47 16L50 15Z" fill="currentColor" />
          <path d="M62 14L62.8 16.2L65 17L62.8 17.8L62 20L61.2 17.8L59 17L61.2 16.2Z" fill="currentColor" />
          <path d="M47 23L47.9 25.4L50.3 26.2L47.9 27L47 29.4L46.1 27L43.7 26.2L46.1 25.4Z" fill="currentColor" />
          <path d="M57 21L57.8 23.2L60 24L57.8 24.8L57 27L56.2 24.8L54 24L56.2 23.2Z" fill="currentColor" />
          <path d="M66 23L66.8 25L68.8 25.8L66.8 26.6L66 28.6L65.2 26.6L63.2 25.8L65.2 25Z" fill="currentColor" />
        </svg>
      );

    case 'Hyundai':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Oval with dynamic italicized H */}
          <ellipse cx="48" cy="22" rx="30" ry="15" stroke="currentColor" strokeWidth="2.4" />
          <path
            d="M32 31L42 13M54 31L64 13M37.5 22.5C43.5 19.8 52.5 24.2 58.5 21.5"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Kia':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Modern angular continuous geometric KIA emblem */}
          <path
            d="M17 31V13M17 23L31 13M23.5 18.5L36 31V13L53 31V13L79 31M61 24H71"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      );

    case 'BMW':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Iconic quadrant roundel */}
          <circle cx="48" cy="22" r="18" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="48" cy="22" r="11.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M48 10.5A11.5 11.5 0 0 0 36.5 22H48V10.5Z" fill="currentColor" />
          <path d="M48 33.5A11.5 11.5 0 0 0 59.5 22H48V33.5Z" fill="currentColor" />
          <line x1="36.5" y1="22" x2="59.5" y2="22" stroke="currentColor" strokeWidth="1.5" />
          <line x1="48" y1="10.5" x2="48" y2="33.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'Mercedes-Benz':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Iconic three-pointed star in ring */}
          <circle cx="48" cy="22" r="18" stroke="currentColor" strokeWidth="2.2" />
          <polygon
            points="48,5.5 50.6,20.2 62.5,31.2 48,24.6 33.5,31.2 45.4,20.2"
            fill="currentColor"
          />
        </svg>
      );

    case 'Audi':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Four interlocking rings */}
          <circle cx="24" cy="22" r="11" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="40" cy="22" r="11" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="56" cy="22" r="11" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="72" cy="22" r="11" stroke="currentColor" strokeWidth="2.4" />
        </svg>
      );

    case 'Mazda':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Winged-M inside sculpted oval */}
          <ellipse cx="48" cy="22" rx="23" ry="16" stroke="currentColor" strokeWidth="2.4" />
          <path
            d="M27.5 16.5C35.5 17.5 43.5 23 48 31.5C52.5 23 60.5 17.5 68.5 16.5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'Lexus':
      return (
        <svg viewBox="0 0 96 44" fill="none" className={className} {...a11yProps}>
          {titleEl}
          {/* Swooping L inside precision oval */}
          <ellipse cx="48" cy="22" rx="27" ry="15.5" stroke="currentColor" strokeWidth="2.4" />
          <path
            d="M52 10.5L36.5 29.5H64"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
