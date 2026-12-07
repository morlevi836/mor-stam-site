import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import CartView from "./CartView";

export const metadata: Metadata = { title: "סל הבקשות", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "סל הבקשות" }]} title="סל הבקשות" intro="כל מה שבחרתם – בבקשה אחת. אחזור אליכם לסגירת הפרטים." />
      <CartView />
    </>
  );
}
