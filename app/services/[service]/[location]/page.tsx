import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SERVICES, LOCATIONS, SERVICE_LOCATION_INTROS, SERVICE_LOCATION_EXTRAS, getService, getLocation, hasServiceLocationPage } from "@/lib/seo-pages-data";

interface Props {
  params: Promise<{ service: string; location: string }>;
}

export async function generateStaticParams() {
  return SERVICES.flatMap((s) =>
    LOCATIONS.filter((l) => hasServiceLocationPage(s.slug, l.slug)).map((l) => ({
      service: s.slug,
      location: l.slug,
    }))
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service: sSlug, location: lSlug } = await params;
  const service = getService(sSlug);
  const location = getLocation(lSlug);
  if (!service || !location) return { title: "Not Found" };

  const title = `${service.name} ${location.name} | ${location.state} | VasDev`;
  const intro = SERVICE_LOCATION_INTROS[sSlug]?.[lSlug] ?? "";
  let description = "";
  for (const sentence of intro.match(/[^.]+\./g) ?? []) {
    if ((description + sentence).trim().length > 155) break;
    description = (description + sentence).trim() + " ";
  }
  description = description.trim() || `${service.name} in ${location.name}, ${location.state}. ${service.metaDescription}`;
  const canonical = `https://www.vasdev.au/services/${service.slug}/${location.slug}`;

  return {
    // absolute: the title already contains the brand, skip the layout template
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: "website", locale: "en_AU", siteName: "VasDev" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ServiceLocationPage({ params }: Props) {
  const { service: sSlug, location: lSlug } = await params;
  const service = getService(sSlug);
  const location = getLocation(lSlug);
  if (!service || !location || !hasServiceLocationPage(sSlug, lSlug)) notFound();

  const uniqueIntro = SERVICE_LOCATION_INTROS[sSlug]?.[lSlug];
  const extras = SERVICE_LOCATION_EXTRAS[sSlug]?.[lSlug];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${service.name} ${location.name}`,
    description: `${service.name} services in ${location.name}, ${location.state}.`,
    provider: {
      "@type": "Person",
      name: "Vasyl Bakhmut",
      url: "https://www.vasdev.au",
    },
    areaServed: {
      "@type": "City",
      name: location.name,
      containedIn: location.state,
    },
    url: `https://www.vasdev.au/services/${service.slug}/${location.slug}`,
    ...(service.priceFrom && {
      offers: {
        "@type": "Offer",
        priceCurrency: "AUD",
        priceSpecification: {
          "@type": "PriceSpecification",
          priceCurrency: "AUD",
          minPrice: service.priceFrom.amount,
          ...(service.priceFrom.per === "month" && { unitText: "MONTH" }),
        },
        url: `https://www.vasdev.au/services/${service.slug}/${location.slug}`,
      },
    }),
  };

  const faqLd = extras && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: extras.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.vasdev.au" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://www.vasdev.au/#services" },
      { "@type": "ListItem", position: 3, name: service.name, item: `https://www.vasdev.au/services/${service.slug}` },
      { "@type": "ListItem", position: 4, name: location.name, item: `https://www.vasdev.au/services/${service.slug}/${location.slug}` },
    ],
  };

  const otherLocations = LOCATIONS.filter((l) => l.slug !== lSlug && hasServiceLocationPage(sSlug, l.slug));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}

      <Navbar />

      <main style={{ paddingTop: "5rem", background: "var(--bg-primary)", minHeight: "100svh" }}>
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" style={{ padding: "1.25rem 1.5rem 0", maxWidth: 1200, margin: "0 auto" }}>
          <ol style={{ display: "flex", gap: "0.4rem", listStyle: "none", margin: 0, padding: 0, fontSize: "0.8rem", color: "var(--text-muted)", flexWrap: "wrap" }}>
            <li><Link href="/" style={{ color: "var(--accent)", textDecoration: "none" }}>Home</Link></li>
            <li style={{ opacity: 0.5 }}>/</li>
            <li><Link href={`/services/${service.slug}`} style={{ color: "var(--accent)", textDecoration: "none" }}>{service.name}</Link></li>
            <li style={{ opacity: 0.5 }}>/</li>
            <li><span>{location.name}</span></li>
          </ol>
        </nav>

        {/* Hero */}
        <section style={{ padding: "3rem 1.5rem 2.5rem", maxWidth: 1200, margin: "0 auto" }}>
          <p className="section-label">
            <span>&#8212;</span> {location.name}, {location.state} <span>&#8212;</span>
          </p>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(1.75rem, 4.5vw, 3rem)",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: "var(--text-primary)",
              marginBottom: "1rem",
              maxWidth: 760,
            }}
          >
            {service.name} {location.name} &#8212; {service.h1} in {location.name}
          </h1>

          {/* Location note badge */}
          <p
            style={{
              display: "inline-block",
              fontSize: "0.8rem",
              fontWeight: 600,
              color: "var(--accent)",
              background: "var(--accent-glow)",
              border: "1px solid var(--accent-glow-strong)",
              borderRadius: "100px",
              padding: "0.3rem 0.875rem",
              marginBottom: "1.25rem",
            }}
          >
            {location.locationNote}
          </p>

          {uniqueIntro && (
            <p style={{ fontSize: "1.0625rem", color: "var(--text-secondary)", lineHeight: 1.75, maxWidth: 640, marginBottom: "2rem" }}>
              {uniqueIntro}
            </p>
          )}


          <div style={{ display: "flex", gap: "0.875rem", flexWrap: "wrap" }}>
            <a href="/#contact" className="btn-primary">Get a Free Quote</a>
            <Link href={`/services/${service.slug}`} className="btn-outline" style={{ fontSize: "0.875rem" }}>
              All {service.name} Services
            </Link>
          </div>
        </section>

        {/* City-specific content. The long service text lives only on the main
            service page (linked below), so city pages are not near-duplicates. */}
        <section style={{ padding: "2rem 1.5rem 3rem", maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {!extras && (
            <div className="glass-card" style={{ padding: "1.75rem 2rem" }}>
              <h2
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(1.125rem, 2.5vw, 1.5rem)",
                  fontWeight: 700,
                  color: "var(--text-primary)",
                  marginBottom: "0.875rem",
                }}
              >
                Working with {location.name} businesses
              </h2>
              <p style={{ fontSize: "0.9375rem", color: "var(--text-secondary)", lineHeight: 1.8, maxWidth: 680 }}>
                {location.locationIntro}
              </p>
              {service.priceFrom && (
                <p style={{ fontSize: "0.9375rem", color: "var(--text-secondary)", lineHeight: 1.8, maxWidth: 680, marginTop: "0.875rem" }}>
                  {service.name} for {location.name} businesses starts from{" "}
                  <strong style={{ color: "var(--text-primary)" }}>
                    ${service.priceFrom.amount.toLocaleString("en-AU")} AUD{service.priceFrom.per === "month" ? " per month" : ""}
                  </strong>
                  , with the final price agreed in writing before any work starts.
                </p>
              )}
            </div>
            )}

            {extras && (
              <div className="glass-card" style={{ padding: "1.75rem 2rem" }}>
                <h2
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "clamp(1.125rem, 2.5vw, 1.5rem)",
                    fontWeight: 700,
                    color: "var(--text-primary)",
                    marginBottom: "0.875rem",
                  }}
                >
                  {service.name} in {location.name}: how it works
                </h2>
                <p style={{ fontSize: "0.9375rem", color: "var(--text-secondary)", lineHeight: 1.8, maxWidth: 680 }}>
                  {extras.body}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1.25rem" }}>
                  {extras.faqs.map((f) => (
                    <div key={f.q}>
                      <h3
                        style={{
                          fontFamily: "var(--font-display)",
                          fontSize: "1rem",
                          fontWeight: 700,
                          color: "var(--text-primary)",
                          marginBottom: "0.35rem",
                        }}
                      >
                        {f.q}
                      </h3>
                      <p style={{ fontSize: "0.9375rem", color: "var(--text-secondary)", lineHeight: 1.75, maxWidth: 680 }}>{f.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="glass-card" style={{ padding: "1.75rem 2rem" }}>
              <h2
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(1.125rem, 2.5vw, 1.5rem)",
                  fontWeight: 700,
                  color: "var(--text-primary)",
                  marginBottom: "0.875rem",
                }}
              >
                More about {service.name}
              </h2>
              <Link
                href={`/services/${service.slug}`}
                style={{ fontSize: "0.9375rem", color: "var(--accent)", fontWeight: 600, textDecoration: "none" }}
              >
                Read the full {service.name} guide &#8594;
              </Link>
            </div>
          </div>
        </section>

        {/* Cross-links */}
        <section
          style={{
            padding: "2.5rem 1.5rem",
            borderTop: "1px solid var(--border)",
            background: "var(--bg-secondary)",
          }}
        >
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
              <Link
                href={`/services/${service.slug}`}
                style={{ fontSize: "0.875rem", color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}
              >
                &#8592; View all {service.name} services
              </Link>
              {otherLocations.map((loc) => (
                <Link
                  key={loc.slug}
                  href={`/services/${service.slug}/${loc.slug}`}
                  style={{ fontSize: "0.875rem", color: "var(--text-secondary)", textDecoration: "none" }}
                >
                  {service.name} {loc.name} &#8594;
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section style={{ padding: "4rem 1.5rem", textAlign: "center" }}>
          <div style={{ maxWidth: 540, margin: "0 auto" }}>
            <h2 className="section-heading" style={{ marginBottom: "1rem" }}>
              Ready to <span className="gradient-text">get started?</span>
            </h2>
            <p style={{ color: "var(--text-secondary)", lineHeight: 1.75, marginBottom: "2rem" }}>
              Book a free consultation and let&apos;s talk about your project in {location.name}.
            </p>
            <a href="/#contact" className="btn-primary">Get a Free Quote</a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
