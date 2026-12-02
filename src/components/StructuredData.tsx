import type { Product } from "@/lib/feed";

const SITE_URL = "https://www.flylady.cz";

type OrganizationSchemaProps = {
  name?: string;
};

export const OrganizationSchema = ({ name = "Flylady.cz" }: OrganizationSchemaProps) => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/icon-512.png`,
      width: 512,
      height: 512,
    },
    description: "Letecké zážitky, tipy a inspirace pro všechny, kdo milují létání.",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
};

type WebsiteSchemaProps = {
  name?: string;
  description?: string;
};

export const WebsiteSchema = ({
  name = "Flylady.cz",
  description = "Letecké zážitky, tipy a inspirace pro všechny, kdo milují létání.",
}: WebsiteSchemaProps) => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    publisher: { "@id": `${SITE_URL}/#organization` },
    name,
    url: SITE_URL,
    description,
    inLanguage: "cs",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
};

type ProductSchemaProps = {
  product: Product;
  description?: string;
};

export const ProductSchema = ({ product, description }: ProductSchemaProps) => {
  const images = product.imageUrls.map((url) => (url.startsWith("http") ? url : `${SITE_URL}${url}`));
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    sku: product.id,
    name: product.name,
    description: description ?? product.description,
    ...(images.length > 0 ? { image: images.length > 1 ? images : images[0] } : {}),
    url: `${SITE_URL}/zazitek/${product.slug}`,
    ...(product.minPriceVat !== null
      ? {
          offers: {
            "@type": "Offer",
            url: product.sellerUrl,
            priceCurrency: "CZK",
            price: product.minPriceVat,
            seller: { "@type": "Organization", name: "Zážitky.cz" },
          },
        }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
};

type CollectionPageSchemaProps = {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; path: string }>;
};

export const CollectionPageSchema = ({ name, description, path, items }: CollectionPageSchemaProps) => {
  const url = `${SITE_URL}${path}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    name,
    description,
    url,
    inLanguage: "cs",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    ...(items.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: items.length,
            itemListElement: items.map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.name,
              url: `${SITE_URL}${item.path}`,
            })),
          },
        }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
};

type BreadcrumbSchemaProps = {
  items: Array<{ name: string; url: string }>;
};

export const BreadcrumbSchema = ({ items }: BreadcrumbSchemaProps) => {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
};
