import {
  Cloud,
  Dumbbell,
  Film,
  Gamepad2,
  Layers,
  MessageCircle,
  Monitor,
  Music2,
  PanelsTopLeft,
  Play,
  ShoppingBag,
  Sparkles,
  Wifi,
} from "lucide-react";
import {
  siApplemusic,
  siClaude,
  siFigma,
  siIcloud,
  siNetflix,
  siPlaystation,
  siSpotify,
  siYoutube,
} from "simple-icons";

const categoryPresentation = {
  Software: { Icon: Monitor, color: "bg-indigo-50 text-indigo-600" },
  Cloud: { Icon: Cloud, color: "bg-cyan-50 text-cyan-600" },
  Entertainment: { Icon: Film, color: "bg-amber-50 text-amber-600" },
  Utilities: { Icon: Wifi, color: "bg-emerald-50 text-emerald-600" },
};

export const SERVICE_PRESETS = [
  { name: "Netflix", category: "Entertainment", Icon: Film, brandIcon: siNetflix },
  { name: "Amazon Prime", category: "Entertainment", Icon: ShoppingBag, brandBadge: { text: "P", background: "#E0F2FE", foreground: "#075985" }, aliases: ["Amazon Prime Video", "Prime Video"] },
  { name: "Spotify", category: "Entertainment", Icon: Music2, brandIcon: siSpotify, aliases: ["Spotify Duo"] },
  { name: "Apple Music / iTunes", category: "Entertainment", Icon: Music2, brandIcon: siApplemusic, aliases: ["Apple Music", "iTunes"] },
  { name: "Apple iCloud+", category: "Cloud", Icon: Cloud, brandIcon: siIcloud },
  { name: "YouTube Premium", category: "Entertainment", Icon: Play, brandIcon: siYoutube },
  { name: "Disney+", category: "Entertainment", Icon: Sparkles, brandBadge: { text: "D+", background: "#EDE9FE", foreground: "#5B21B6" } },
  { name: "ChatGPT Plus", category: "Software", Icon: MessageCircle, brandBadge: { text: "AI", background: "#DCFCE7", foreground: "#166534" } },
  { name: "Adobe Creative Cloud", category: "Software", Icon: Layers, brandBadge: { text: "CC", background: "#FFE4E6", foreground: "#9F1239" }, aliases: ["Adobe", "Adobe CC"] },
  { name: "Figma", category: "Software", Icon: PanelsTopLeft, brandIcon: siFigma, aliases: ["Figma Pro"] },
  { name: "Microsoft 365", category: "Software", Icon: Monitor, brandBadge: { text: "365", background: "#DBEAFE", foreground: "#1E40AF" }, aliases: ["Office 365"] },
  { name: "Google One", category: "Cloud", Icon: Cloud, brandBadge: { text: "1", background: "#FEF3C7", foreground: "#92400E" } },
  { name: "PlayStation Plus", category: "Entertainment", Icon: Gamepad2, brandIcon: siPlaystation },
  { name: "Xbox Game Pass", category: "Entertainment", Icon: Gamepad2, brandBadge: { text: "X", background: "#DCFCE7", foreground: "#166534" }, aliases: ["Xbox"] },
  { name: "Gym / Fitness", category: "Utilities", Icon: Dumbbell, aliases: ["Gym", "Fitness"] },
  { name: "Broadband / Mobile", category: "Utilities", Icon: Wifi, aliases: ["Broadband", "Mobile"] },
  { name: "Claude", category: "Software", Icon: MessageCircle, brandIcon: siClaude, aliases: ["Claude Pro"] },
  { name: "AWS Cloud", category: "Cloud", Icon: Cloud },
];

const presetsByName = new Map(
  SERVICE_PRESETS.flatMap((preset) =>
    [preset.name, ...(preset.aliases ?? [])].map((name) => [name.toLowerCase(), preset]),
  ),
);

export function getServicePresentation(name, category) {
  const preset = presetsByName.get(name?.trim().toLowerCase());
  if (preset) {
    return {
      Icon: preset.Icon,
      brandIcon: preset.brandIcon,
      brandBadge: preset.brandBadge,
      color: (categoryPresentation[category] ?? categoryPresentation[preset.category]).color,
    };
  }

  return { ...(categoryPresentation[category] ?? categoryPresentation.Software), brandIcon: null, brandBadge: null };
}
