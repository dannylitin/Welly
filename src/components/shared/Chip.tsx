interface ChipProps {
  label: string
  active?: boolean
  onClick?: () => void
  icon?: string
  size?: 'sm' | 'md'
  variant?: 'default' | 'filter'
}

export function Chip({
  label,
  active = false,
  onClick,
  icon,
  size = 'md',
  variant = 'default',
}: ChipProps) {
  const sizeClasses = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
  const baseClasses = `inline-flex items-center gap-1 rounded-full font-medium transition-all press-scale select-none ${sizeClasses}`

  const variantClasses = variant === 'filter'
    ? active
      ? 'bg-welly-blue text-white'
      : 'bg-welly-gray-100 text-welly-gray-700 hover:bg-welly-gray-200'
    : active
      ? 'bg-welly-blue/10 text-welly-blue border border-welly-blue/30'
      : 'bg-welly-gray-100 text-welly-gray-600 border border-transparent'

  return (
    <button
      type="button"
      className={`${baseClasses} ${variantClasses}`}
      onClick={onClick}
    >
      {icon && <span>{icon}</span>}
      {label}
    </button>
  )
}
