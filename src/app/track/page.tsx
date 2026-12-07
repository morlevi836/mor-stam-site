import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import TrackForm from "./TrackForm";

export const metadata: Metadata = { title: "מעקב אחרי הזמנה" };

export default function TrackPage() {
  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "מעקב אחרי הזמנה" }]} title="מעקב אחרי הזמנה" intro="מכניסים את מספר הפנייה (קיבלתם אותו אחרי השליחה) ואת הטלפון – ורואים איפה ההזמנה עומדת." />
      <TrackForm />
    </>
  );
}
