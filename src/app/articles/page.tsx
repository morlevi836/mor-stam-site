import type { Metadata } from "next";
import { ARTICLES } from "@/lib/articles";
import ArticleCard from "@/components/ArticleCard";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "מאמרים", description: "הלכות, מדריכים וסיפורים מעולם הסת״ם." };

export default function Articles() {
  return (
    <>
      <PageTitle
        crumbs={[{ href: "/", label: "דף הבית" }, { label: "מאמרים" }]}
        title="מאמרים"
        intro="הלכות, מדריכים וסיפורים מעולם הסת״ם – כדי שתדעו מה אתם קונים ולמה זה חשוב."
      />
      <section className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-3">
        {ARTICLES.map((a) => (
          <ArticleCard key={a.slug} a={a} />
        ))}
      </section>
    </>
  );
}
