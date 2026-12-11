import { useState, type IframeHTMLAttributes } from 'react'
import { MapPin } from 'lucide-react'
import './MapEmbed.css'

// Once a visitor has asked for a map, show the others too until the page is reloaded.
let mapsRequested = false

/**
 * A Google map that is loaded only when the visitor asks for it (DPDP: nothing from a
 * third party before the visitor's own action). Takes the same attributes as <iframe>
 * and fills the same space.
 */
export default function MapEmbed(props: IframeHTMLAttributes<HTMLIFrameElement> & { title: string }) {
  const [show, setShow] = useState(mapsRequested)

  if (show) return <iframe {...props} />

  return (
    <div className="map-embed">
      <MapPin size={26} aria-hidden="true" />
      <strong>{props.title}</strong>
      <button type="button" onClick={() => { mapsRequested = true; setShow(true) }}>
        Show map
      </button>
      <span>The map comes from Google. Showing it connects your browser to Google.</span>
    </div>
  )
}
