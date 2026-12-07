import { SITE_URL, SITE_NAME, SCHOOL_INFO } from '@/lib/constants'

function serializeJsonLd(data: Record<string, unknown>) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export default function JsonLd() {
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: [
      'Ayushman Academy',
      'Ayushman Educational Academy Semli Bari',
      'Ayushman Educational Academy Sehore',
      'AEA Semli Bari',
    ],
    url: SITE_URL,
    inLanguage: 'en-IN',
    publisher: {
      '@id': `${SITE_URL}/#school`,
    },
  }

  const schoolSchema = {
    '@context': 'https://schema.org',
    '@type': ['School', 'EducationalOrganization'],
    '@id': `${SITE_URL}/#school`,
    name: SITE_NAME,
    alternateName: [
      'Ayushman Academy',
      'Ayushman Educational Academy Semli Bari',
      'Ayushman Educational Academy Sehore',
    ],
    description:
      'Ayushman Educational Academy, Kundiya Dhaga Road, Semli Bari, District Sehore, Madhya Pradesh. Director: Nilesh Vishwakarma.',
    url: SITE_URL,
    logo: `${SITE_URL}/logo-crest.png`,
    image: `${SITE_URL}/logo-crest.png`,
    telephone: SCHOOL_INFO.telephone,
    founder: {
      '@type': 'Person',
      name: SCHOOL_INFO.director,
      jobTitle: 'Director',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: SCHOOL_INFO.streetAddress,
      addressLocality: SCHOOL_INFO.locality,
      addressRegion: SCHOOL_INFO.region,
      addressCountry: SCHOOL_INFO.country,
    },
    areaServed: ['Semli Bari', 'Sehore', 'Ashta', 'Sonkatch', 'Madhya Pradesh'],
    sameAs: [SCHOOL_INFO.instagramUrl, SCHOOL_INFO.facebookUrl],
  }

  const schemas = [websiteSchema, schoolSchema]

  return (
    <>
      {schemas.map((schema) => (
        <script
          key={schema['@id']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
        />
      ))}
    </>
  )
}
