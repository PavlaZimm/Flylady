import type { ProductCopy } from "@/lib/product-copy";
import { RichText } from "@/components/RichText";

const formatDate = (value: string) => new Intl.DateTimeFormat("cs-CZ", { dateStyle: "long", timeZone: "UTC" }).format(new Date(value));

function Block({ heading, items }: { heading: string; items: string[] }) {
  if (!items.length) return null;
  return <div className="space-y-3">
    <h3 className="text-lg font-semibold text-slate-900">{heading}</h3>
    <ul className="list-disc space-y-2 pl-5 leading-relaxed text-slate-700">{items.map((item) => <li key={item}><RichText text={item} /></li>)}</ul>
  </div>;
}

export function ProductCopySection({ copy, name }: { copy: ProductCopy; name: string }) {
  return <section className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8" aria-labelledby="product-copy-heading">
    <h2 id="product-copy-heading" className="text-xl font-semibold text-slate-900">Co je v ceně a na co se zeptat: {name}</h2>
    <div className="grid gap-8 lg:grid-cols-3">
      <Block heading="Co je v ceně" items={copy.included} />
      <Block heading="Pro koho a s jakými limity" items={copy.forWhom} />
      <Block heading="Na co si dát pozor" items={copy.watchOut} />
    </div>
    <p className="text-xs text-slate-600">
      Údaje ověřeny {formatDate(copy.checked)} na stránkách nabídky Zážitky.cz{copy.sources.length ? <>: {copy.sources.map((source, index) => <span key={source.url}>{index > 0 && ", "}<a href={source.url} className="underline" target="_blank" rel="noopener noreferrer">{source.label}</a></span>)}</> : null}. Podmínky se mohou měnit, před koupí je zkontrolujte.
    </p>
  </section>;
}
