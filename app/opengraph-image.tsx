import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const alt = 'Ayushman Educational Academy | Semli Bari, Sehore'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function Image() {
  const logoBuffer = await readFile(join(process.cwd(), 'public/logo-crest.png'))
  const logoSrc = `data:image/png;base64,${logoBuffer.toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#fafafa',
          padding: 36,
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            backgroundColor: '#fafafa',
            border: '2px solid #e4e4e7',
            borderRadius: 20,
            padding: '52px 60px',
          }}
        >
          {/* Header with School Crest */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                width: 112,
                height: 112,
                borderRadius: 20,
                backgroundColor: '#ffffff',
                border: '1px solid #e4e4e7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 8,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoSrc}
                width={96}
                height={96}
                alt="Ayushman Educational Academy Crest"
                style={{ objectFit: 'contain' }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px 16px',
                borderRadius: 999,
                border: '1px solid #e4e4e7',
                backgroundColor: '#ffffff',
                fontSize: 15,
                fontWeight: 600,
                color: '#52525b',
                letterSpacing: 1,
              }}
            >
              OFFICIAL PORTAL
            </div>
          </div>

          {/* Title & Address */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                fontSize: 56,
                fontWeight: 800,
                color: '#09090b',
                lineHeight: 1.12,
                letterSpacing: -1,
                marginBottom: 16,
              }}
            >
              Ayushman Educational Academy
            </div>
            <div
              style={{
                fontSize: 27,
                fontWeight: 500,
                color: '#52525b',
                lineHeight: 1.35,
              }}
            >
              Kundiya Dhaga Road, Semli Bari, Sehore (M.P.)
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid #e4e4e7',
              paddingTop: 24,
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: '#18181b',
              }}
            >
              Director: Nilesh Vishwakarma  ·  +91 9098293521
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 600,
                color: '#71717a',
              }}
            >
              AEA
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
