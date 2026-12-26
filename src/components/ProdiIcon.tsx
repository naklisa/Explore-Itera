"use client";

import {
  Activity,
  Anchor,
  Atom,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  Code2,
  Cog,
  Compass,
  Cpu,
  Dna,
  Droplets,
  Factory,
  Flame,
  FlaskConical,
  Flower2,
  Gauge,
  Globe,
  HeartPulse,
  Layers,
  Leaf,
  Map,
  Mountain,
  Palette,
  Pickaxe,
  Pill,
  Plane,
  Radio,
  Sigma,
  Sparkles,
  Sprout,
  Target,
  Telescope,
  TrainFront,
  Trees,
  TrendingUp,
  UtensilsCrossed,
  Waves,
  Wheat,
  Wifi,
  Zap,
  type LucideProps,
} from "lucide-react";
import type { ProdiIconName } from "@/data/prodi";
import type { QuizOptionIcon } from "@/data/quiz";

const PRODI_ICON_MAP: Record<ProdiIconName, React.ComponentType<LucideProps>> = {
  Code2,
  Cpu,
  Factory,
  Cog,
  Pickaxe,
  FlaskConical,
  Mountain,
  Radio,
  Layers,
  UtensilsCrossed,
  Atom,
  Sprout,
  Wheat,
  Trees,
  Wifi,
  Zap,
  HeartPulse,
  Sparkles,
  Flame,
  Gauge,
  Activity,
  Building2,
  Compass,
  Palette,
  Map,
  Leaf,
  Globe,
  Anchor,
  Flower2,
  TrainFront,
  Droplets,
  Plane,
  BarChart3,
  Pill,
  Telescope,
  Dna,
  Calculator,
  Sigma,
  Waves,
};

const QUIZ_ICON_MAP: Record<QuizOptionIcon, React.ComponentType<LucideProps>> = {
  Calculator,
  Code2,
  Atom,
  FlaskConical,
  Dna,
  Globe,
  Palette,
  TrendingUp,
  Cpu,
  Building2,
  Leaf,
  HeartPulse,
  Compass,
  Layers,
  Factory,
  Telescope,
  Mountain,
  Briefcase,
  BookOpen,
  Target,
};

interface ProdiIconProps extends LucideProps {
  name: ProdiIconName;
}

export function ProdiIcon({ name, ...props }: ProdiIconProps) {
  const Icon = PRODI_ICON_MAP[name] ?? Code2;
  return <Icon {...props} />;
}

interface QuizIconProps extends LucideProps {
  name: QuizOptionIcon;
}

export function QuizIcon({ name, ...props }: QuizIconProps) {
  const Icon = QUIZ_ICON_MAP[name] ?? Target;
  return <Icon {...props} />;
}
