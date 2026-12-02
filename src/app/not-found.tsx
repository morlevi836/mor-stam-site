import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="container-site flex flex-col items-center gap-5 py-28 text-center">
      <h1 className="font-serif text-5xl font-bold">העמוד לא נמצא</h1>
      <p className="text-xl text-muted">אולי הקישור השתנה. אפשר לחזור לדף הבית או לחנות.</p>
      <div className="flex gap-4">
        <Button href="/">לדף הבית</Button>
        <Button href="/shop/mezuzot" variant="outline">לחנות</Button>
      </div>
    </section>
  );
}
