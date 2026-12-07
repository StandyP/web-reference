"use client";

import Link from "next/link";
import { useLocale } from "./LocaleProvider";

export default function AddSiteHeading() {
  const { t } = useLocale();
  return (
    <div className="mb-7">
      <Link
        href="/"
        className="type-badge mb-5 inline-flex items-center gap-1.5 text-fg-muted transition-colors hover:text-fg"
      >
        <span aria-hidden>←</span> {t("detail.back")}
      </Link>
      <h1 className="type-display">{t("add.title")}</h1>
      <p className="type-body mt-2 text-fg-muted">{t("add.intro")}</p>
    </div>
  );
}
