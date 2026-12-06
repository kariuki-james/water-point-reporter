import { divIcon } from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import '../css/map.css'
import { useTheme } from '../hooks/useTheme'
import { timeAgo } from '../lib/timeAgo'

export type WaterPointStatus = 'WORKING' | 'BROKEN'
export type ConfidenceTier = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN'

export interface WaterPoint {
  id: number
  name: string
  type: string
  ward: string
  latitude: number
  longitude: number
  latestStatus: WaterPointStatus | null
  latestReportedAt: string | null
  confidence: {
    score: number | null
    tier: ConfidenceTier
  }
}

export interface WaterPointsMapProps {
  points: WaterPoint[]
  onSelect: (id: number) => void
}

const NAIROBI_CENTER: [number, number] = [-1.2864, 36.8172]

function markerIcon(status: WaterPointStatus | null) {
  const color =
    status === 'WORKING'
      ? '#16a34a'
      : status === 'BROKEN'
        ? '#dc2626'
        : '#94a3b8'

  return divIcon({
    className: 'water-point-marker',
    html: `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="8" fill="${color}" stroke="#ffffff" stroke-width="3" /></svg>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11],
  })
}

function confidenceText(confidence: WaterPoint['confidence']) {
  const score =
    confidence.score === null ? '—' : confidence.score.toFixed(2)
  return `${confidence.tier} (${score})`
}

const TILE_LAYERS = {
  dark: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    attribution:
      'Tiles © Esri — Esri, HERE, Garmin, © OpenStreetMap contributors, and the GIS user community',
  },
  light: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    attribution:
      'Tiles © Esri — Esri, HERE, Garmin, © OpenStreetMap contributors, and the GIS user community',
  },
} as const

export function WaterPointsMap({
  points,
  onSelect,
}: WaterPointsMapProps) {
  const { theme } = useTheme()
  const tiles = TILE_LAYERS[theme]

  return (
    <MapContainer
      center={NAIROBI_CENTER}
      zoom={11}
      className='water-points-map'
    >
      <TileLayer
        key={theme}
        attribution={tiles.attribution}
        url={tiles.url}
      />
      {points.map((point) => (
        <Marker
          key={point.id}
          position={[point.latitude, point.longitude]}
          icon={markerIcon(point.latestStatus)}
          eventHandlers={{ click: () => onSelect(point.id) }}
        >
          <Popup>
            <div
              className='water-point-popup'
              role='button'
              tabIndex={0}
              onClick={(event) => {
                event.stopPropagation()
                onSelect(point.id)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  onSelect(point.id)
                }
              }}
            >
              <h3>{point.name}</h3>
              <p>Type: {point.type}</p>
              <p>Ward: {point.ward}</p>
              <p>
                Latest status: {point.latestStatus ?? 'No reports yet'}
              </p>
              <p>
                Last reported:{' '}
                {point.latestReportedAt
                  ? timeAgo(point.latestReportedAt)
                  : 'No reports yet'}
              </p>
              <p>Confidence: {confidenceText(point.confidence)}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

export default WaterPointsMap
