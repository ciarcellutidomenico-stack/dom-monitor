import { FASE_COLORS } from '../../utils/constants'

const COLOR_CLASSES = {
  blue: 'badge-blue',
  yellow: 'badge-yellow',
  orange: 'badge-orange',
  purple: 'badge-purple',
  indigo: 'badge-indigo',
  green: 'badge-green',
  gray: 'badge-gray',
  red: 'badge-red',
}

export default function Badge({ 
  children, 
  fase, 
  color, 
  size = 'default',
  className = '' 
}) {
  // Determine color from fase or explicit color
  let badgeColor = color
  if (fase && !color) {
    badgeColor = FASE_COLORS[fase] || 'gray'
  }
  
  const colorClass = COLOR_CLASSES[badgeColor] || COLOR_CLASSES.gray
  const sizeClass = size === 'lg' ? 'px-3 py-1.5 text-sm' : ''

  return (
    <span className={`${colorClass} ${sizeClass} ${className}`}>
      {children}
    </span>
  )
}

