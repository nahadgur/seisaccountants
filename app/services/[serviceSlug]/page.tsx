// app/services/[serviceSlug]/page.tsx
// Server component. Owns metadata, static params, and JSON-LD.
// All interactivity lives in ServicePageClient.tsx.

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { services, getServiceBySlug } from '@/data/services';
import { LOCATIONS } from '@/data/locations';
import { siteConfig } from '@/data/site';
import { guides } from '@/data/guides';
import { buildBreadcrumbSchema } from '@/lib/breadcrumbs';
import ServicePageClient from './ServicePageClient';

interface Props {
 params: Promise<{ serviceSlug: string }>;
}

export function generateStaticParams() {
 return services.map(s => ({ serviceSlug: s.slug }));
}

export async function generateMetadata({ params: paramsPromise }: Props): Promise<Metadata> {
  const params = await paramsPromise;
 const service = getServiceBySlug(params.serviceSlug);
 if (!service) return {};

 // Search title and snippet come from metaTitle/metaDescription where set.
 // The title is absolute: the root template appends "| SEIS Accountants",
 // which pushed the query terms past the SERP truncation point.
 const title = service.metaTitle ?? service.title;
 const description = service.metaDescription ?? service.description;
 const url = `${siteConfig.url}/services/${service.slug}/`;

 return {
 title: { absolute: title },
 description,
 alternates: { canonical: url },
 robots: { index: true, follow: true },
 openGraph: {
 title,
 description,
 url,
 siteName: siteConfig.name,
 type: 'website',
 images: [{ url: service.image, alt: service.title }],
 },
 twitter: {
 card: 'summary_large_image',
 title,
 description,
 images: [service.image],
 },
 };
}

export default async function ServicePage({ params: paramsPromise }: Props) {
  const params = await paramsPromise;
 const service = getServiceBySlug(params.serviceSlug);
 if (!service) notFound();

 const pageUrl = `${siteConfig.url}/services/${service.slug}/`;
 const combinedFaqs = service.faqs ?? [];
 const relatedGuide = guides.find((g) => g.serviceSlug === service.slug) ?? null;

 // Service schema
 const serviceSchema = {
 '@context': 'https://schema.org',
 '@type': 'Service',
 '@id': `${pageUrl}#service`,
 name: service.title,
 description: service.description,
 url: pageUrl,
 serviceType: `${service.title}, SEIS and EIS accountancy service`,
 provider: { '@id': `${siteConfig.url}/#organization` },
 areaServed: {
 '@type': 'AdministrativeArea',
 name: 'United Kingdom',
 containedInPlace: { '@type': 'Country', name: 'United Kingdom' },
 },
 offers: {
 '@type': 'Offer',
 price: '0',
 priceCurrency: 'GBP',
 description: 'Free fixed written quote within 48 hours, with no obligation. Fees are set per filing and confirmed in the quote before any work begins.',
 availability: 'https://schema.org/InStock',
 },
 };

 // FAQPage schema
 const faqSchema = {
 '@context': 'https://schema.org',
 '@type': 'FAQPage',
 mainEntity: combinedFaqs.map(faq => ({
 '@type': 'Question',
 name: faq.question,
 acceptedAnswer: { '@type': 'Answer', text: faq.answer },
 })),
 };

 // BreadcrumbList schema
 const breadcrumbSchema = buildBreadcrumbSchema([
 { label: 'Services', href: '/services/' },
 { label: service.title },
 ]);

 return (
 <>
 <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
 <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
 <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
 <ServicePageClient
 service={service}
 totalCities={Object.values(LOCATIONS).flat().length}
 combinedFaqs={combinedFaqs}
 relatedGuide={relatedGuide}
 />
 </>
 );
}
