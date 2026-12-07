import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getArticles, getSettings } from "@/lib/data";
import ArticleCard from "@/components/ArticleCard";
import ArticleBody, { headings } from "@/components/ArticleBody";
import { ReadingProgress, ShareButtons } from "@/components/ReadingTools";
import { Ornament, Picture, SectionHeading } from "@/components/ui";
import { SITE, waLink } from "@/lib/site";

export async function generateStaticParams() {
  const list = (await getArticles()).map((a) => ({ slug: a.slug }));
  // at least one entry is required at build time; items added later render on demand
  return list.length ? list : [{ slug: "welcome" }];
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = (await getArticles()).find((x) => x.slug === slug);
  return {
    title: a?.title,
    description: a?.excerpt,
    keywords: a ? [a.tag, ...(a.tags ?? [])] : undefined,
    openGraph: a ? { title: a.title, description: a.excerpt, type: "article", images: a.imageUrl ? [a.imageUrl] : undefined } : undefined,
  };
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const [all, s] = await Promise.all([getArticles(), getSettings()]);
  const a = all.find((x) => x.slug === slug);
  if (!a) notFound();

  // related: most shared tags first, then same topic
  const mine = new Set([a.tag, ...(a.tags ?? [])]);
  const more = all
    .filter((x) => x.slug !== a.slug)
    .map((x) => ({ x, score: [x.tag, ...(x.tags ?? [])].filter((t) => mine.has(t)).length }))
    .sort((p, q) => q.score - p.score)
    .slice(0, 3)
    .map((r) => r.x);
  const toc = headings(a.body);
  const date = a.publishedAt ? new Date(a.publishedAt).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" }) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    author: { "@type": "Person", name: SITE.owner },
    datePublished: a.publishedAt ?? undefined,
    image: a.imageUrl ?? undefined,
    keywords: [...mine].join(", "),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ReadingProgress />

      {/* header */}
      <header className="paper relative overflow-hidden border-b border-line bg-parchment">
        <div className="container-site relative grid items-center gap-8 py-10 md:grid-cols-[1.1fr_1fr] md:py-12 lg:gap-10 lg:py-16">
          <div className="flex flex-col gap-4">
            <nav aria-label="פירורי לחם" className="text-sm text-muted">
              <Link href="/" className="hover:text-gold">דף הבית</Link> / <Link href="/articles" className="hover:text-gold">מאמרים</Link> /{" "}
              <Link href={`/articles?tag=${encodeURIComponent(a.tag)}`} className="hover:text-gold">{a.tag}</Link>
            </nav>
            <span className="w-fit rounded-full bg-ink px-4 py-1 text-sm font-semibold text-gold-light">{a.tag}</span>
            <h1 className="font-serif text-[32px] font-black leading-[1.15] md:text-4xl lg:text-[54px]">{a.title}</h1>
            {a.excerpt && <p className="text-xl leading-8 text-muted">{a.excerpt}</p>}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
              <span className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold font-serif text-lg font-bold text-white">מ</span>
                <span>
                  <b className="text-ink">{SITE.owner}</b> · סופר סת״ם מוסמך
                </span>
              </span>
              {date && <span>· {date}</span>}
              <span>· {a.readMinutes} דקות קריאה</span>
            </div>
          </div>
          <Picture src={a.imageUrl} caption={a.title} className="aspect-[4/3] w-full rounded-2xl shadow-[0_30px_60px_-30px_rgba(30,26,22,.5)]" />
        </div>
      </header>

      <div className="container-site grid gap-12 py-14 lg:grid-cols-[240px_1fr_240px]">
        {/* table of contents */}
        <aside className="hidden lg:block">
          {toc.length > 1 && (
            <nav aria-label="תוכן המאמר" className="sticky top-28 flex flex-col gap-2 border-r-2 border-gold-light pr-4 text-sm">
              <span className="mb-1 font-serif text-lg font-bold">במאמר</span>
              {toc.map((h) => (
                <a key={h.id} href={`#${h.id}`} className="text-muted transition-colors hover:text-gold">{h.text}</a>
              ))}
            </nav>
          )}
        </aside>

        <article id="article-body" className="mx-auto w-full max-w-[720px]">
          <ArticleBody lines={a.body} />
          <Ornament className="my-10" />
          {a.tags && a.tags.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {a.tags.map((t) => (
                <Link key={t} href={`/articles?tag=${encodeURIComponent(t)}`} className="rounded-full border border-line bg-white px-3 py-1 text-sm hover:border-gold hover:text-gold">
                  #{t}
                </Link>
              ))}
            </div>
          )}
          <ShareButtons title={a.title} />

          <aside className="relative mt-10 overflow-hidden rounded-2xl bg-ink p-8 text-parchment">
            <span aria-hidden="true" className="font-stam pointer-events-none absolute -left-4 -top-10 text-[180px] leading-none text-gold/15">ש</span>
            <h2 className="relative font-serif text-2xl font-bold">יש לכם שאלה?</h2>
            <p className="relative mt-2 text-gold-light">אשמח לעזור ולייעץ – בלי התחייבות. כתבו לי בוואטסאפ.</p>
            <a href={waLink(s, `שלום מור, קראתי את המאמר "${a.title}" ויש לי שאלה`)} className="relative mt-5 inline-block rounded-md bg-gold px-6 py-3 font-bold text-white hover:bg-[#6c521f]">
              דברו איתי בוואטסאפ
            </a>
          </aside>
        </article>
        <div className="hidden lg:block" />
      </div>

      {more.length > 0 && (
        <section className="paper bg-parchment py-20">
          <div className="container-site">
            <SectionHeading eyebrow="להמשך קריאה" title="מאמרים קשורים" />
            <div className="grid gap-10 md:grid-cols-3">
              {more.map((m) => (
                <ArticleCard key={m.slug} a={m} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
