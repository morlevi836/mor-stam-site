"use client";

import Link from "next/link";
import { useState } from "react";
import { useBasket, useSettings } from "@/components/providers";
import { useMember } from "@/components/member";
import RequestForm from "@/components/RequestForm";
import { formatPrice } from "@/lib/site";

export default function CartView() {
  const basket = useBasket();
  const member = useMember();
  const discount = Number(useSettings().memberDiscount) || 0;
  const [sent, setSent] = useState(false);
  const hasInquiry = basket.items.some((i) => i.unit === null);
  const needsAddress = basket.items.some((i) => i.options.includes("משלוח"));
  const summary = basket.items.map((i) => `${i.title} (${i.options}) × ${i.qty}`).join(" | ");

  if (!basket.items.length && !sent)
    return (
      <div className="container-site flex flex-col items-center gap-4 py-24 text-center">
        <h2 className="font-serif text-3xl font-bold">סל הבקשות ריק</h2>
        <p className="text-muted">בוחרים מוצרים בחנות ולוחצים &quot;הוספה לסל הבקשות&quot; – ואז שולחים בקשה אחת על הכול.</p>
        <Link href="/shop" className="rounded-md bg-ink px-8 py-3.5 font-bold text-parchment">לחנות</Link>
      </div>
    );

  return (
    <div className="container-site grid gap-10 py-12 lg:grid-cols-[1fr_440px]">
      <section aria-label="המוצרים בסל">
        {basket.items.length > 0 && (
          <ul className="divide-y divide-line rounded-xl border border-line bg-white">
            {basket.items.map((i) => (
              <li key={i.key} className="flex flex-wrap items-center gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <Link href={`/product/${i.slug}`} className="font-serif text-xl font-bold hover:text-gold">{i.title}</Link>
                  <p className="text-sm text-muted">{i.options}</p>
                </div>
                <div className="flex items-center gap-4 rounded-md border border-line px-3 py-1">
                  <button aria-label="הוספה" className="text-xl text-gold" onClick={() => basket.setQty(i.key, i.qty + 1)}>+</button>
                  <span className="min-w-5 text-center font-bold">{i.qty}</span>
                  <button aria-label="הפחתה" className="text-xl text-muted" onClick={() => basket.setQty(i.key, i.qty - 1)}>−</button>
                </div>
                <span className="w-28 text-left font-serif text-xl font-bold">{i.unit === null ? "לבירורים" : formatPrice(i.unit * i.qty)}</span>
                <button className="text-sm text-wax" onClick={() => basket.remove(i.key)}>הסרה</button>
              </li>
            ))}
          </ul>
        )}
        {basket.items.length > 0 && (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-parchment p-5">
            <span className="font-serif text-xl font-bold">סה״כ משוער</span>
            <span className="font-serif text-3xl font-bold">
              {formatPrice(basket.total)}
              {hasInquiry && <span className="text-base font-normal text-muted"> + פריטים לבירורים</span>}
            </span>
          </div>
        )}
        {basket.items.length > 0 && discount > 0 && (
          <p className="mt-2 rounded-lg border border-gold-light px-4 py-2.5 text-sm">
            {member.session ? (
              <>✦ כלקוח/ה רשום/ה: <b>{formatPrice(Math.round((basket.total * (100 - discount)) / 100))}</b> אחרי {discount}% הנחה</>
            ) : (
              <>✦ <Link href="/account" className="font-bold text-gold">נרשמים חינם</Link> ומקבלים {discount}% הנחה על ההזמנה</>
            )}
          </p>
        )}
        <p className="mt-4 text-sm text-muted">
          אין תשלום באתר. אחרי שתשלחו את הבקשה אחזור אליכם, נעבור יחד על הפרטים, ואשלח קישור אישי לתשלום באשראי או בביט (או
          תשלום במזומן).
        </p>
      </section>
      <section className="h-fit rounded-xl border border-line bg-white p-7" aria-label="פרטים לשליחה">
        <h2 className="mb-4 font-serif text-2xl font-bold">שליחת הבקשה</h2>
        <RequestForm
          kind="order"
          summary={summary}
          amount={basket.total}
          withAddress={needsAddress}
          items={basket.items.map(({ title, options, qty, unit }) => ({ title, options, qty, unit }))}
          onDone={() => {
            setSent(true);
            basket.clear();
          }}
        />
      </section>
    </div>
  );
}
