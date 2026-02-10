const variantClasses = {
  primary: 'bg-sky-600 hover:bg-sky-500 text-white active:scale-[0.98] shadow-panel hover:shadow-panel-hover',
  secondary: 'bg-slate-600 hover:bg-slate-500 text-white active:scale-[0.98] border border-slate-500/50',
  success: 'bg-green-600 hover:bg-green-700 text-white',
  successDisabled: 'bg-gray-600 cursor-not-allowed text-white',
  primaryDisabled: 'bg-slate-600 cursor-not-allowed text-slate-300'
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
  const base = 'px-4 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 ease-out disabled:cursor-not-allowed disabled:transform-none'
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
