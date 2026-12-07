import { redirect } from "next/navigation";
import { getCategories } from "@/lib/data";
import { PageTitle } from "@/components/ui";

export default async function Shop() {
  const cats = await getCategories();
  if (cats.length) redirect(`/shop/${cats[0].slug}`);
  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "חנות" }]} title="החנות" intro="החנות בהקמה – בקרוב יעלו לכאן המוצרים." />
    </>
  );
}
