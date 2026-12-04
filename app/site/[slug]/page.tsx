import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ShotViewer from "@/components/ShotViewer";
import { SiteInfo, SiteNav } from "@/components/SiteDetail";
import { getAllSites, getSite } from "@/lib/sites";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllSites().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const site = getSite(slug);
  return { title: site ? `${site.name} — Web Reference` : "Web Reference" };
}

export default async function SiteDetailPage({ params }: Params) {
  const { slug } = await params;
  const site = getSite(slug);
  if (!site) notFound();

  const all = getAllSites();
  const i = all.findIndex((s) => s.slug === site.slug);
  const prev = i > 0 ? all[i - 1] : null;
  const next = i < all.length - 1 ? all[i + 1] : null;

  return (
    <>
      <SiteInfo site={site} />
      <ShotViewer site={site} />
      <SiteNav prev={prev} next={next} />
    </>
  );
}
