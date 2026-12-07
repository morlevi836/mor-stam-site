import type { Metadata } from "next";
import { getProducts } from "@/lib/data";
import { PageTitle } from "@/components/ui";
import AccountView from "./AccountView";

export const metadata: Metadata = { title: "האזור האישי", robots: { index: false } };

export default async function AccountPage() {
  const products = await getProducts();
  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "האזור האישי" }]} title="האזור האישי" />
      <AccountView products={products} />
    </>
  );
}
