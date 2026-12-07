import type { Metadata } from "next";
import AddSiteForm from "@/components/AddSiteForm";
import AddSiteHeading from "@/components/AddSiteHeading";

export const metadata: Metadata = {
  title: "사이트 등록 — Web Reference",
};

export default function AddSitePage() {
  return (
    <div className="mx-auto max-w-[560px] px-5 pb-24 pt-10 md:px-8">
      <AddSiteHeading />
      <AddSiteForm />
    </div>
  );
}
