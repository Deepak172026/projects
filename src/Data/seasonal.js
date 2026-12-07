// Set to true to preview the festive look outside December, then set it back to false.
const FORCE_FESTIVE = false

export const isFestiveSeason = () => FORCE_FESTIVE || new Date().getMonth() === 11

// Swaps the browser-tab icon for the Santa-hat version during December.
export const applySeasonalFavicon = () => {
  if (!isFestiveSeason() || typeof document === 'undefined') return

  document.querySelectorAll("link[rel~='icon']").forEach((link) => link.remove())

  const link = document.createElement('link')
  link.rel = 'icon'
  link.type = 'image/svg+xml'
  link.href = '/favicon-santa.svg'
  document.head.appendChild(link)
}