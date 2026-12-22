import { useState } from 'react'

interface Props {
  src?: string | null
  name: string
  size?: number
}

// Product image loaded straight from the url in the data (hotlinked).
// Falls back to a letter badge if there is no url or the image fails to load.
export function Thumb({ src, name, size = 40 }: Props) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <span className="thumb thumb-fallback" style={{ width: size, height: size, fontSize: size * 0.45 }}>
        {name.charAt(0)}
      </span>
    )
  }

  return (
    <img
      className="thumb"
      style={{ width: size, height: size }}
      src={src}
      alt={name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}
