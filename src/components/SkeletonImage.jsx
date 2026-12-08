import { useState } from 'react'

const SkeletonImage = ({ src, alt = '', className = '', containerClassName = '' }) => {
  const [loaded, setLoaded] = useState(false)

  return (
    <span className={`relative block overflow-hidden bg-orange-50 ${containerClassName}`}>
      {!loaded && <span className="skeleton-shimmer absolute inset-0" aria-hidden="true" />}
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`relative block transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      />
    </span>
  )
}

export default SkeletonImage
