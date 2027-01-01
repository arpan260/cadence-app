import { getServicePresentation } from "../data/servicePresets.js";

export default function ServiceIcon({ name, category, size = 16, strokeWidth = 2 }) {
  const { Icon, brandIcon, brandBadge } = getServicePresentation(name, category);

  if (brandIcon) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={`#${brandIcon.hex}`}
        role="img"
        aria-label={`${brandIcon.title} logo`}
      >
        <path d={brandIcon.path} />
      </svg>
    );
  }

  if (brandBadge) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        role="img"
        aria-label={`${name} monogram badge`}
      >
        <rect x="1" y="1" width="22" height="22" rx="6" fill={brandBadge.background} />
        <text
          x="12"
          y="12"
          textAnchor="middle"
          dominantBaseline="central"
          fill={brandBadge.foreground}
          fontFamily="system-ui, sans-serif"
          fontSize={brandBadge.text.length > 2 ? "7" : "10"}
          fontWeight="700"
        >
          {brandBadge.text}
        </text>
      </svg>
    );
  }

  return <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}
