import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata, truncateText } from "@/lib/seo";
import { getPrimaryCategory } from "@/lib/categories";
// Read the shared hourly catalogue snapshot on each request; do not cache stale routes separately.
export const revalidate = 0;
import Image from "next/image";
import Link from "next/link";
import {
  getAviationCatalog,
  getProductBySlug,
} from "@/lib/feed";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductSchema } from "@/components/StructuredData";
import { getProductRegions, regionLabel } from "@/lib/regions";
import { describeVariant, summarizeVariants } from "@/lib/variants";
import { ProductPriceGuide } from "@/components/ProductPriceGuide";
import { ProductCopySection } from "@/components/ProductCopySection";
import { ADDITIONAL_PRODUCT_COPY } from "@/lib/additional-product-copy";
import { getProductCopy as getBaseProductCopy, stripLinks } from "@/lib/product-copy";

const getProductCopy = (id: string) => ADDITIONAL_PRODUCT_COPY[id] ?? getBaseProductCopy(id);

type PageProps = {
  params: Promise<{ slug: string }>;
};

const formatPrice = (value: number | null) => {
  if (value === null) return "Cena na dotaz";
  return new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency: "CZK",
    maximumFractionDigits: 0,
  }).format(value);
};

export const generateMetadata = async ({
  params,
}: PageProps): Promise<Metadata> => {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();
  return pageMetadata(product.name, truncateText(stripLinks(getProductCopy(product.id)?.lead ?? product.description)), `/zazitek/${product.slug}`, product.imageUrls[0]);

};

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const { products, fetchedAt } = await getAviationCatalog();
  const product = products.find((item) => item.slug === slug);

  if (!product) notFound();
  const category = getPrimaryCategory(product);
  const regions = getProductRegions(product);
  const copy = getProductCopy(product.id);
  const cheapest = summarizeVariants(product)?.cheapest;
  const cheapestLabel = cheapest ? [describeVariant(cheapest), cheapest.variant.location].filter(Boolean).join(" · ") : "";

  return (
    <>
      {/* Structured Data pro SEO */}
      <ProductSchema product={product} description={copy ? stripLinks(copy.lead) : undefined} />

      <div className="space-y-8">
        {/* Breadcrumbs navigace */}
        <Breadcrumbs
          items={[
            { name: "Domů", href: "/" },
            { name: "Zážitky", href: "/zazitky" },
            ...(category ? [{ name: category.title, href: `/${category.slug}` }] : []),
            { name: product.name, href: `/zazitek/${product.slug}` },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="order-2 lg:order-1">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-slate-100">
            {product.imageUrls[0] ? (
              <Image
                src={product.imageUrls[0]}
                alt={product.name}
                fill
                loading="eager"
                fetchPriority="high"
                className="object-cover"
                sizes="(max-width: 1023px) calc(100vw - 48px), 640px"
              />
            ) : null}
          </div>
        </div>
        <aside className="order-1 flex flex-col gap-5 self-start rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8 lg:order-2 lg:sticky lg:top-24">
          {/* Badge */}
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
              Nabídka Zážitky.cz
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {product.name}
            </h1>
            {category && (
              <p className="mt-2 text-sm text-slate-600">
                Kategorie: <Link href={`/${category.slug}`} className="underline underline-offset-2 hover:text-slate-900">{category.title}</Link>
              </p>
            )}
          </div>

          <p className="text-sm leading-relaxed text-slate-600">{copy ? stripLinks(copy.lead) : product.description}</p>

          {/* Cena */}
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-slate-600">{product.minPriceVat === null ? "Cena" : "Cena od"}</span>
              <div className="text-right">
                <span className="text-2xl font-bold text-slate-900">
                  {formatPrice(product.minPriceVat)}
                </span>
              </div>
            </div>
          </div>

          {cheapestLabel && <p className="-mt-3 text-xs leading-relaxed text-slate-600">Nejnižší cena platí pro: {cheapestLabel}. Cenu své varianty ověřte u prodejce.</p>}
          {product.variants.length > 0 && <a href="#varianty" className="inline-flex min-h-11 items-center text-sm font-medium text-slate-700 underline underline-offset-4">Porovnat varianty a ceny ({product.variants.length})</a>}

          {/* Hlavní CTA */}
          <a
            href={product.url}
            data-affiliate-placement="product_main"
            target="_blank"
            rel="sponsored nofollow noopener"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-700 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-green-600/25 transition hover:bg-green-800"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            Koupit na Zážitky.cz
            <svg className="h-4 w-4 transition group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </a>

          <p className="text-center text-xs text-slate-600">
            Nákup přes Zážitky.cz. Affiliate odkaz: můžeme získat provizi.
          </p>

          {/* Detaily */}
          <div className="space-y-2.5 text-sm">
            {regions.length > 0 ? (
              <div className="flex items-start gap-3 text-slate-600">
                <svg className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{regions.length === 1 ? "Kraj" : "Kraje"}: {regions.map(regionLabel).join(", ")}</span>
              </div>
            ) : null}
            {product.location ? (
              <div className="flex items-center gap-3 text-slate-600">
                <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{product.location}</span>
              </div>
            ) : null}
            {product.deliveryDate ? (
              <div className="flex items-center gap-3 text-slate-600">
                <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{product.deliveryDate}</span>
              </div>
            ) : null}
            <div className="flex items-center gap-3 text-slate-600">
              <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span>Platnost poukazu ověřte u prodejce</span>
            </div>
          </div>

          {/* Trust signály */}
          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 text-green-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Podmínky u prodejce</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 text-green-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Doručení dle nabídky</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 text-green-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Rezervace u pořadatele</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 text-green-600" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Varianty zážitku</span>
            </div>
          </div>
        </aside>
      </div>

        {product.imageUrls.length > 1 ? (
          <div className="grid grid-cols-3 gap-3">
            {product.imageUrls.slice(1, 4).map((url, index) => (
              <div
                key={url}
                className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100"
              >
                <Image
                  src={url}
                  alt={`${product.name} – fotografie ${index + 2}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 30vw, 350px"
                />
              </div>
            ))}
          </div>
        ) : null}

        {copy && <ProductCopySection copy={copy} name={product.name} />}

        <ProductPriceGuide product={product} updatedAt={new Date(fetchedAt)} />

        {product.variants.length ? (
          <details id="varianty" className="group scroll-mt-24 space-y-4" aria-labelledby="variants-heading" open={product.variants.length <= 8}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold text-slate-900">
              <h2 id="variants-heading" className="text-xl font-semibold text-slate-900">
                Všechny varianty z nabídky prodejce ({product.variants.length})
              </h2>
              <span className="text-sm font-normal text-slate-500 group-open:hidden">Zobrazit</span>
            </summary>
            <dl className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5">
              {product.variants.map((variant) => (
                <div
                  key={variant.id}
                  className="grid gap-2 py-4 sm:grid-cols-[1fr_auto] sm:gap-5"
                >
                  <dt className="text-sm text-slate-700">
                    {variant.name}{variant.location ? ` · ${variant.location}` : ""}
                  </dt>
                  <dd className="whitespace-nowrap text-sm font-semibold text-slate-900">
                    {formatPrice(variant.priceVat)}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-sm text-slate-600">Vybranou lokalitu, délku a počet osob zvolíte v nabídce prodejce. Odkaz otevře nabídku zážitku, nikoli předvolenou variantu.</p>
            <a href={product.url} target="_blank" rel="sponsored nofollow noopener" data-affiliate-placement="product_variants" className="inline-flex min-h-11 items-center justify-center rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">Vybrat variantu na Zážitky.cz</a>
          </details>
        ) : null}
      <section className="space-y-4 rounded-3xl bg-white p-8">
        <h2 className="text-xl font-semibold">Než vyberete variantu</h2>
        <p className="text-sm text-slate-600">Ceny a popis přebíráme od Zážitky.cz. Nejnižší cena nemusí patřit vaší vybrané lokalitě a délce. Aktuální cenu a podmínky ověřte u prodejce. Za nákup přes affiliate odkaz můžeme získat provizi.</p>
        <a href={product.url} target="_blank" rel="sponsored nofollow noopener" data-affiliate-placement="product_end" className="inline-flex min-h-11 items-center justify-center rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800">Ověřit cenu a termín na Zážitky.cz</a>
        {category && <><ul className="list-disc space-y-2 pl-5">{category.checklist.map((item) => <li key={item}>{item}</li>)}</ul><Link className="inline-block underline" href={`/${category.slug}`}>Porovnat další nabídky: {category.title}</Link></>}
      </section>
      </div>
    </>
  );
}
