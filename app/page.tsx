import SiteBrowser from "@/components/SiteBrowser";
import { getAllSites } from "@/lib/sites";

export default function Home() {
  const sites = getAllSites();
  return <SiteBrowser sites={sites} />;
}
