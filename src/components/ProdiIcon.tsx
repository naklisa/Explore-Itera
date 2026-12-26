"use client";

import {
  BarChart3,
  Building2,
  Calculator,
  Code2,
  Cog,
  Compass,
  Cpu,
  Dna,
  Factory,
  Leaf,
  Map,
  Palette,
  Pickaxe,
  Pill,
  Telescope,
  type LucideProps,
} from "lucide-react";
import type { ProdiItem } from "@/data/prodi";

const ICON_MAP: Record<ProdiItem["iconName"], React.ComponentType<LucideProps>> = {
  Code2,
  Cpu,
  Factory,
  Cog,
  Pickaxe,
  Building2,
  Compass,
  Palette,
  Map,
  Leaf,
  BarChart3,
  Pill,
  Telescope,
  Dna,
  Calculator,
};

interface ProdiIconProps extends LucideProps {
  name: ProdiItem["iconName"];
}

export function ProdiIcon({ name, ...props }: ProdiIconProps) {
  const Icon = ICON_MAP[name] ?? Code2;
  return <Icon {...props} />;
}
