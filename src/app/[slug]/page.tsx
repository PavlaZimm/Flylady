import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductSection } from "@/components/ProductSection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CollectionPageSchema } from "@/components/StructuredData";
import { CATEGORY_CONFIG, getCategoryBySlug, matchesCategory } from "@/lib/categories";
import { getAviationProducts, getAviationCatalog } from "@/lib/feed";
import { getAllPosts } from "@/lib/blog";
import { pageMetadata, truncateText } from "@/lib/seo";
import { formatCzk, plural, summarizeCategory } from "@/lib/category-stats";
import { CategoryInsights } from "@/components/CategoryInsights";
import { CategoryGuide } from "@/components/CategoryGuide";
import { PhotoFigure } from "@/components/PhotoFigure";
import { commonPlace, groupByRegion } from "@/lib/regions";

type PageProps = { params: Promise<{ slug: string }> };
// Read the shared hourly catalogue snapshot on each request; do not cache stale routes separately.
export const revalidate = 0;
export const generateStaticParams = async () => CATEGORY_CONFIG.map((category) => ({ slug: category.slug }));
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();
  const products = (await getAviationProducts()).filter((product) => matchesCategory(product, category));
  const stats = summarizeCategory(products);
  const place = commonPlace(groupByRegion(products), stats.offerCount);
  const heading = place ? `${category.title} ${place}` : category.title;
  if (stats.minPrice === null) return pageMetadata(`${category.title}: nabídky a jak vybrat`, category.description, `/${slug}`, category.photo?.src);
  const offers = `${stats.offerCount} ${plural(stats.offerCount, "nabídka", "nabídky", "nabídek")}`;
  const suffix = `Ceny od ${formatCzk(stats.minPrice)}, ${offers}.`;
  return pageMetadata(`${heading}: ceny od ${formatCzk(stats.minPrice)}, ${offers}`, `${truncateText(category.description, 159 - suffix.length)} ${suffix}`, `/${slug}`, category.photo?.src);
}
export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();
  const { products: catalogProducts, fetchedAt } = await getAviationCatalog();
  const products = catalogProducts.filter((product) => matchesCategory(product, category));
  const guides = (await getAllPosts()).filter((post) => post.category === slug);
  const stats = summarizeCategory(products);
  const regions = groupByRegion(products);
  const place = commonPlace(regions, stats.offerCount);
  return <div className="space-y-10">
    <CollectionPageSchema
      name={place ? `${category.title} ${place}` : category.title}
      description={category.description}
      path={`/${slug}`}
      items={products.map((product) => ({ name: product.name, path: `/zazitek/${product.slug}` }))}
    />
    <Breadcrumbs items={[{ name: "Zážitky", href: "/zazitky" }, { name: category.title, href: `/${slug}` }]} />
    <header className="max-w-3xl space-y-4"><h1 className="text-3xl font-semibold">{category.title}{place && ` ${place}`}</h1><p>{category.description}</p><p className="text-slate-600">{category.seoText}</p>{stats.minPrice !== null && <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium"><a href="#ceny" className="underline">Ceny od {formatCzk(stats.minPrice)}</a><span className="text-slate-500">{stats.offerCount} {plural(stats.offerCount, "nabídka", "nabídky", "nabídek")}</span>{regions.length > 0 && <a href="#kraje" className="underline">Přehled podle krajů</a>}</p>}</header>
    {category.guide?.length ? <a href="#jak-vybrat" className="inline-block font-medium underline underline-offset-2">Jak vybrat a porovnat nabídky</a> : null}
    {category.photo && <PhotoFigure photo={category.photo} className="max-w-3xl" />}
    {products.length ? <ProductSection title="Nabídky a ceny" products={products} /> : <p>V této kategorii teď nemáme dostupnou nabídku. Projděte si <Link href="/zazitky" className="underline">další zážitky</Link>.</p>}
    <CategoryInsights category={category} stats={stats} regions={regions} place={place} updatedAt={new Date(fetchedAt)} />
    <CategoryGuide category={category} />
    <section className="space-y-4 rounded-3xl bg-white p-8"><h2 className="text-2xl font-semibold">Co ověřit před nákupem</h2><ul className="list-disc space-y-3 pl-5">{category.checklist.map((item) => <li key={item}>{item}</li>)}</ul><p className="text-sm text-slate-600">Ceny a varianty pocházejí z nabídky Zážitky.cz. Rozhodující cenu a podmínky ověřte u prodejce před objednávkou.</p><Link href="/blog/jak-vybrat-letecky-zazitek" className="inline-block underline">Průvodce výběrem dárku</Link></section>
    {guides.length > 0 && <section className="space-y-5"><h2 className="text-2xl font-semibold">Průvodci výběrem a lokalitami</h2><div className="grid gap-4 md:grid-cols-2">{guides.map((post) => <Link key={post.slug} href={`/blog/${post.slug}`} className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-slate-500"><h3 className="font-semibold">{post.title}</h3><p className="mt-2 text-sm text-slate-600">{post.description}</p></Link>)}</div></section>}
    <nav aria-label="Další kategorie" className="flex flex-wrap gap-4">{CATEGORY_CONFIG.filter((item) => item.slug !== slug).map((item) => <Link key={item.slug} href={`/${item.slug}`} className="text-sm underline">{item.title}</Link>)}</nav>
  </div>;
}
