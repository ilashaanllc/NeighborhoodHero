import { site } from '@/lib/site'

type Place = { lat: number; lon: number; side: 'left' | 'right' | 'above' | 'below'; dx?: number }

/** Real coordinates; label sides are chosen so names never collide, on phones included. */
const places: Record<string, Place> = {
  Dallas: { lat: 32.7767, lon: -96.797, side: 'below' },
  'Fort Worth': { lat: 32.7555, lon: -97.3308, side: 'below' },
  Arlington: { lat: 32.7357, lon: -97.1081, side: 'above' },
  Irving: { lat: 32.814, lon: -96.9489, side: 'above' },
  Plano: { lat: 33.0198, lon: -96.6989, side: 'right' },
  Garland: { lat: 32.9126, lon: -96.6389, side: 'right' },
  'Grand Prairie': { lat: 32.746, lon: -96.9978, side: 'below', dx: 22 },
  Mesquite: { lat: 32.7668, lon: -96.5992, side: 'below' },
  Frisco: { lat: 33.1507, lon: -96.8236, side: 'left' },
  McKinney: { lat: 33.1972, lon: -96.6398, side: 'above' },
  Carrollton: { lat: 32.9756, lon: -96.8899, side: 'left' },
  Richardson: { lat: 32.9483, lon: -96.7299, side: 'right' },
}

const project = (lat: number, lon: number) => ({
  x: Math.round((lon + 97.45) * 839),
  y: Math.round((33.3 - lat) * 1000),
})

/** Simplified interstates, for orientation only. */
const roads: [number, number][][] = [
  [[32.74, -97.55], [32.7555, -97.3308], [32.757, -97.1], [32.765, -96.95], [32.7767, -96.797], [32.82, -96.63], [32.9, -96.4]],
  [[33.35, -97.17], [33.0, -97.23], [32.7555, -97.3308], [32.6, -97.32]],
  [[33.35, -97.12], [33.04, -97.0], [32.93, -96.905], [32.7767, -96.797], [32.6, -96.82]],
  [[32.7767, -96.797], [32.9483, -96.7299], [33.0198, -96.7], [33.1972, -96.6398], [33.35, -96.6]],
  [[32.9, -97.04], [32.925, -96.9], [32.923, -96.76], [32.86, -96.65], [32.7668, -96.62], [32.66, -96.6]],
]

export function ServiceMap() {
  const cities = site.serviceArea.filter((name) => places[name])
  return (
    <svg
      viewBox="0 0 860 660"
      role="img"
      aria-label={`Map of ${site.region} showing ${cities.join(', ')}`}
      className="w-full rounded-3xl bg-secondary"
    >
      <g fill="none" stroke="var(--card)" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
        {roads.map((road, i) => (
          <polyline
            key={i}
            points={road
              .map(([lat, lon]) => {
                const { x, y } = project(lat, lon)
                return `${x},${y}`
              })
              .join(' ')}
          />
        ))}
      </g>
      {cities.map((name) => {
        const { lat, lon, side, dx = 0 } = places[name]
        const { x, y } = project(lat, lon)
        const major = name === 'Dallas' || name === 'Fort Worth'
        const r = major ? 15 : 10
        const label = {
          left: { x: x - r - 9, y: y + 9, textAnchor: 'end' as const },
          right: { x: x + r + 9, y: y + 9, textAnchor: 'start' as const },
          above: { x, y: y - r - 10, textAnchor: 'middle' as const },
          below: { x: x + dx, y: y + r + 30, textAnchor: 'middle' as const },
        }[side]
        return (
          <g key={name} aria-hidden="true">
            <circle cx={x} cy={y} r={r} fill={major ? 'var(--accent)' : 'var(--primary)'} stroke="var(--card)" strokeWidth="4" />
            <text
              {...label}
              className={major ? 'text-[2.2rem] font-extrabold md:text-[1.8rem]' : 'text-[1.9rem] font-semibold md:text-[1.45rem]'}
              fill="var(--primary)"
              stroke="var(--secondary)"
              strokeWidth="7"
              paintOrder="stroke"
            >
              {name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
