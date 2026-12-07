import type { Metadata } from "next";
import { getArticles } from "@/lib/data";
import { PageTitle } from "@/components/ui";
import ArticlesBrowser from "@/components/ArticlesBrowser";

export const metadata: Metadata = {
  title: "מאמרים",
  description: "הלכות, מדריכים וסיפורים מעולם הסת״ם – מזוזות, תפילין, מגילות וספרי תורה.",
};

export default async function ArticlesPage() {
  const articles = await getArticles();
  return (
    <>
      <PageTitle
        crumbs={[{ href: "/", label: "דף הבית" }, { label: "מאמרים" }]}
        title="מאמרים"
        intro="הלכות, מדריכים וסיפורים מעולם הסת״ם – כדי שתדעו מה אתם קונים ולמה זה חשוב."
      />
      <section className="container-site py-14">
        <ArticlesBrowser articles={articles} />
      </section>
    </>
  );
}
