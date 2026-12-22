import type { Metadata } from "next";

export const brand = "VoltLab Builds";
export const origin = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://voltlab-builds.vercel.app",
).origin;
export const absolute = (path: string) => new URL(path, origin).href;
export const shareImage = absolute("/voltlab-ember-social.jpg");
export const homeTitle =
  "VoltLab Builds | Arduino & Electronics Project Kits India";
export const homeDescription =
  "Shop hand-assembled Arduino project kits, sensors and boards for school and college projects. Built and tested in Noida, India.";

export function pageMeta(
  path: string,
  title: string,
  description: string,
  photo?: string | null,
  noindex = false,
): Metadata {
  const url = absolute(path);
  const heading = path === "/" ? title : title + " | " + brand;
  const images = photo
    ? [{ url: absolute(photo), alt: title }]
    : [
        {
          url: shareImage,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: "VoltLab Builds with an orange-lit Arduino Uno board",
        },
      ];
  return {
    title: { absolute: heading },
    description,
    alternates: { canonical: url },
    robots: {
      index: !noindex,
      follow: true,
      googleBot: {
        index: !noindex,
        follow: true,
        "max-image-preview": "large",
      },
    },
    openGraph: {
      type: "website",
      siteName: brand,
      locale: "en_IN",
      title: heading,
      description,
      url,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: heading,
      description,
      images,
    },
  };
}

export const sections = {
  all: {
    name: "Electronics project kits & components",
    description:
      "Compare Arduino projects, sensors and development boards for student projects. Check current prices and stock at VoltLab Builds.",
  },
  arduino: {
    name: "Arduino project kits",
    description:
      "Explore hand-built Arduino kits for school and college projects. Learn how code, sensors and motors work together.",
  },
  "non-arduino": {
    name: "Non-Arduino project kits",
    description:
      "Explore electronic circuits that work without an Arduino board. Learn how components respond to changes in their surroundings.",
  },
  accessory: {
    name: "Development boards, sensors & accessories",
    description:
      "Find boards, sensors and prototyping accessories for your next electronics project.",
  },
};
export function sectionKey(key: string) {
  return Object.prototype.hasOwnProperty.call(sections, key)
    ? (key as keyof typeof sections)
    : "all";
}
export const catalogPath = (key: string) =>
  key === "all" ? "/products" : "/products?category=" + encodeURIComponent(key);
export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absolute(path),
    })),
  };
}
