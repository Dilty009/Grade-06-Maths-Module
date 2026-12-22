import { createPortal } from 'react-dom'
import { useTravel } from './travel'

const PUFFS = [[-8, 62, 46], [12, 48, 40], [28, 66, 52], [48, 52, 44], [64, 68, 54], [84, 54, 48], [2, 20, 60], [40, 18, 66], [78, 20, 62]]

export default function Clouds() {
  const clouds = useTravel((s) => s.clouds)
  if (!clouds) return null
  // Outside the app, so that they also close over the welcome in index.html.
  return createPortal(
    <div className={`clouds ${clouds}`} aria-hidden="true">
      {['left', 'right'].map((side) => (
        <div key={side} className={side}>
          {PUFFS.map(([top, out, size], i) => (
            <i key={i} style={{ top: `${top}%`, [side]: `${out - size / 2}%`, width: `${size}vmax`, height: `${size}vmax`, marginTop: `${-size / 2}vmax` }} />
          ))}
        </div>
      ))}
    </div>,
    document.body,
  )
}
