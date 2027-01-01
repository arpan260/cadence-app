import { getServicePresentation } from "../data/servicePresets.js";

export default function ServiceIcon({ name, category, size = 16, strokeWidth = 2 }) {
  const { Icon, brandIcon } = getServicePresentation(name, category);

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

  return <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}
