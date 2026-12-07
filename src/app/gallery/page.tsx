import type { Metadata } from "next";
import { getGallery } from "@/lib/data";
import { ImagePlaceholder, PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "גלריה", description: "תמונות מהעבודה – מזוזות, תפילין, מגילות וספרי תורה." };

export default async function GalleryPage() {
  const items = await getGallery();
  const cats = [...new Set(items.map((i) => i.category).filter(Boolean))] as string[];
  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "גלריה" }]} title="גלריה" intro="הצצה לשולחן הכתיבה – אותיות, קלפים ועבודות שיצאו מהבית." />
      <section className="container-site py-14">
        {items.length === 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {["אותיות מקרוב", "מזוזה מוכנה", "פרשיות תפילין", "מגילה פתוחה", "קולמוס ודיו", "יריעה בכתיבה", "תעודת הסמכה", "ספר תורה"].map((c) => (
              <ImagePlaceholder key={c} caption={c} className="aspect-square rounded-lg" />
            ))}
          </div>
        ) : (
          <>
            {cats.length > 1 && <p className="mb-6 text-muted">{cats.join(" · ")}</p>}
            <div className="columns-2 gap-4 md:columns-3 [&>figure]:mb-4">
              {items.map((g) => (
                <figure key={g.id} className="break-inside-avoid overflow-hidden rounded-lg bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.image_url} alt={g.caption ?? "עבודה של מור לוי"} loading="lazy" className="w-full" />
                  {g.caption && <figcaption className="p-3 text-sm text-muted">{g.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
}
