import React, { useState, useEffect } from 'react'

const variants = {
  success: 'bg-green-900/90 border-green-600/60 text-green-100 shadow-lg',
  error: 'bg-red-900/95 border-red-700/80 text-red-100 shadow-lg',
  info: 'bg-slate-800/95 border-slate-600/80 text-slate-100 shadow-lg'
}

function Toast({ message, variant = 'success', duration = 2500, onDismiss }) {
  const [isExiting, setIsExiting] = useState(false)
  const [isEntering, setIsEntering] = useState(true)

  useEffect(() => {
    if (!message) return
    setIsEntering(true)
    setIsExiting(false)
    const enterId = requestAnimationFrame(() => {
      requestAnimationFrame(() => setIsEntering(false))
    })
    return () => cancelAnimationFrame(enterId)
  }, [message])

  useEffect(() => {
    if (!message || !onDismiss) return
    let exitTimer
    const timer = setTimeout(() => {
      setIsExiting(true)
      exitTimer = setTimeout(onDismiss, 250)
    }, duration)
    return () => {
      clearTimeout(timer)
      if (exitTimer) clearTimeout(exitTimer)
    }
  }, [message, duration, onDismiss])

  if (!message) return null

  const variantClass = variants[variant] || variants.info
  const visible = !isEntering && !isExiting

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl border backdrop-blur-sm transition-all duration-250 ease-out ${variantClass} ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
      }`}
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        {variant === 'success' && (
          <svg className="w-5 h-5 flex-shrink-0 text-green-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        )}
        {variant === 'error' && (
          <svg className="w-5 h-5 flex-shrink-0 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        )}
        {message}
      </span>
    </div>
  )
}

export default Toast
