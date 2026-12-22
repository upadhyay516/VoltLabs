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
  "Shop hand-assembled Arduino and non-Arduino project kits, sensors and boards for school and college projects. Built and tested in Noida, India.";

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
      "Compare Arduino kits, ready-to-use circuits, sensors and boards for student projects. Check current prices and stock at VoltLab Builds.",
  },
  arduino: {
    name: "Arduino project kits",
    description:
      "Explore hand-built Arduino projects for college and school, from ultrasonic parking sensors to line-following robots and RFID door locks.",
  },
  "non-arduino": {
    name: "Non-Arduino project kits",
    description:
      "Explore electronics without programming. Try a clap switch, rain alarm or water level indicator to see how sensors and circuits work.",
  },
  accessory: {
    name: "Development boards, sensors & accessories",
    description:
      "Find Arduino Uno and ESP32 boards, breadboards, ultrasonic sensors and LCD modules for your next electronics project.",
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
