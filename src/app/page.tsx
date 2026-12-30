import { HeroSection } from "@/components/HeroSection";
import { getPublicSiteSettings } from "@/lib/siteSettingsServer";

export const revalidate = 60;

export default async function HomePage() {
  const settings = await getPublicSiteSettings();

  return (
    <HeroSection
      expoAnnouncement={settings.expo_announcement}
      madingEnabled={settings.mading_enabled}
    />
  );
}
