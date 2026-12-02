import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ARTICLES, getArticle } from "@/lib/articles";
import ArticleCard from "@/components/ArticleCard";
import { ImagePlaceholder, SectionHeading } from "@/components/ui";
import { whatsappLink } from "@/lib/site";


export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  return { title: a?.title, description: a?.excerpt };
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  const more = ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 3);

  return (
    <>
      <article className="mx-auto max-w-3xl px-6 py-14">
        <nav aria-label="פירורי לחם" className="mb-4 text-sm text-muted">
          <Link href="/" className="hover:text-gold">דף הבית</Link> / <Link href="/articles" className="hover:text-gold">מאמרים</Link> / {a.tag}
        </nav>
        <span className="text-sm font-semibold text-gold">{a.tag}</span>
        <h1 className="mt-2 font-serif text-4xl font-bold leading-tight md:text-5xl">{a.title}</h1>
        <p className="mt-3 text-sm text-muted">מור לוי · {a.readMinutes} דקות קריאה</p>
        <ImagePlaceholder caption="תמונה למאמר" className="my-8 aspect-[16/9] rounded-xl" />
        <div className="prose-he">
          {a.body.map((b, i) =>
            b.startsWith("## ") ? <h2 key={i}>{b.slice(3)}</h2> : b.startsWith("> ") ? <blockquote key={i}>{b.slice(2)}</blockquote> : <p key={i}>{b}</p>,
          )}
        </div>
        <aside className="mt-10 rounded-xl bg-ink p-8 text-parchment">
          <h2 className="font-serif text-2xl font-bold">יש לכם שאלה?</h2>
          <p className="mt-2 text-gold-light">אשמח לעזור ולייעץ – כתבו לי בוואטסאפ.</p>
          <a href={whatsappLink(`שלום מור, קראתי את המאמר "${a.title}" ויש לי שאלה`)} className="mt-4 inline-block rounded-md bg-gold px-6 py-3 font-bold text-white">
            דברו איתי בוואטסאפ
          </a>
        </aside>
      </article>
      <section className="bg-parchment py-20">
        <div className="container-site">
          <SectionHeading eyebrow="להמשך קריאה" title="מאמרים נוספים" />
          <div className="grid gap-10 md:grid-cols-3">
            {more.map((m) => (
              <ArticleCard key={m.slug} a={m} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
