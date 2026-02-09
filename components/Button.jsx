const variantClasses = {
  primary: 'bg-blue-600 hover:bg-blue-700 text-white',
  secondary: 'bg-gray-600 hover:bg-gray-700 text-white',
  success: 'bg-green-600 hover:bg-green-700 text-white',
  successDisabled: 'bg-gray-600 cursor-not-allowed text-white',
  primaryDisabled: 'bg-gray-600 cursor-not-allowed text-white'
}

function Button({
  onClick,
  disabled = false,
  variant = 'primary',
  className = '',
  children,
  type = 'button'
}) {
  const isDisabled = Boolean(disabled)
  const variantKey = isDisabled && (variant === 'success' || variant === 'primary')
    ? variant + 'Disabled'
    : variant
  const base = 'px-4 py-2 rounded-xl shadow-lg transition-colors duration-200 disabled:cursor-not-allowed'
  const classes = `${base} ${variantClasses[variantKey] || variantClasses.primary} ${className}`.trim()

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={classes}
    >
      {children}
    </button>
  )
}

export default Button
