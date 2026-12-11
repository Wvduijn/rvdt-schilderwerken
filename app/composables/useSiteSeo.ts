import { site } from '~/content/site'
import { faq } from '~/content/faq'
import { plaatsen } from '~/content/werkgebied'
import { diensten } from '~/content/diensten'

export function useSiteSeo() {
  const { public: pub } = useRuntimeConfig()
  const url = pub.siteUrl
  const title = 'Schilder in Katwijk aan Zee · renovlies behangen · RT Schilderwerken'
  const description =
    'René van der Tuijn, schilder in Katwijk aan Zee. Binnen- en buitenschilderwerk en specialist in renovlies behangen. Vaste prijs vooraf, gratis offerte binnen 5 werkdagen.'

  useSeoMeta({
    title,
    description,
    ogTitle: 'RT Schilderwerken — schilder in Katwijk aan Zee',
    ogDescription: description,
    ogType: 'website',
    ogLocale: 'nl_NL',
    ogUrl: url,
    ogImage: `${url}/og-image.jpg`,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: 'RT Schilderwerken — logo op diepblauw geschilderd hout',
    twitterCard: 'summary_large_image',
    themeColor: '#070024',
    // Keeps test deployments out of search results (see `indexable` in nuxt.config.ts)
    robots: pub.indexable ? 'index, follow' : 'noindex, nofollow',
  })

  useHead({
    link: [{ rel: 'canonical', href: url }],
    script: [
      // Marks that JS runs, so CSS can hide elements that JS will reveal
      { innerHTML: "document.documentElement.classList.add('js')", tagPosition: 'head' },
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'HousePainter',
          '@id': `${url}/#business`,
          name: site.name,
          founder: { '@type': 'Person', name: site.owner },
          url,
          telephone: site.phone.href.replace('tel:', ''),
          email: site.email,
          image: `${url}/og-image.jpg`,
          logo: `${url}/apple-touch-icon.png`,
          priceRange: '€€',
          address: {
            '@type': 'PostalAddress',
            streetAddress: site.address.street,
            postalCode: site.address.postalCode,
            addressLocality: site.address.city,
            addressCountry: site.address.country,
          },
          geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
          areaServed: plaatsen.map((p) => ({ '@type': 'City', name: p.name })),
          openingHoursSpecification: [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
              opens: '07:30',
              closes: '17:00',
            },
          ],
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Schilderwerkzaamheden',
            itemListElement: diensten.map((d) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: d.title, description: d.description },
            })),
          },
          sameAs: [site.instagram.url],
          vatID: site.btw,
        }),
      },
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faq.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }),
      },
    ],
  })
}
