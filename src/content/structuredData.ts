import { site } from "./site";

const { name, fullName, url, email, meta, strategy, delivery, footer } = site;

const id = (key: string) => `${url}/#${key}`;
const inLanguage = "en-GB";

const service = (title: string, description: string) => ({
  "@type": "Offer",
  itemOffered: {
    "@type": "Service",
    name: title,
    description: description.replaceAll("\u00a0", " "),
    provider: { "@id": id("organization") },
  },
});

/** What the page already says about the company, in the form search engines read (schema.org). */
export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": id("organization"),
      name: fullName,
      alternateName: name,
      legalName: footer.company,
      url,
      email,
      description: meta.description,
      logo: { "@type": "ImageObject", url: `${url}/apple-icon.png`, width: 180, height: 180 },
      image: `${url}/opengraph-image.jpg`,
      identifier: {
        "@type": "PropertyValue",
        propertyID: "Companies House company number",
        value: "09553489",
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: "124 City Road",
        addressLocality: "London",
        postalCode: "EC1V 2NX",
        addressCountry: "GB",
      },
      makesOffer: [service(strategy.title, strategy.text), service(delivery.tag, delivery.title)],
    },
    {
      "@type": "WebSite",
      "@id": id("website"),
      name: fullName,
      alternateName: name,
      url,
      inLanguage,
      publisher: { "@id": id("organization") },
    },
    {
      "@type": "WebPage",
      "@id": id("webpage"),
      name: meta.title,
      description: meta.description,
      url,
      inLanguage,
      isPartOf: { "@id": id("website") },
      about: { "@id": id("organization") },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${url}/opengraph-image.jpg`,
        width: 1200,
        height: 630,
      },
    },
  ],
};
