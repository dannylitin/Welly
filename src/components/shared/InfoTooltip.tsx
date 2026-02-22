import { useState } from 'react'

interface InfoTooltipProps {
  text: string
}

export function InfoTooltip({ text }: InfoTooltipProps) {
  const [show, setShow] = useState(false)

  return (
    <span className="relative inline-block">
      <button
        type="button"
        className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-welly-gray-200 text-welly-gray-500 text-[10px] font-bold leading-none"
        onClick={() => setShow(!show)}
        onBlur={() => setShow(false)}
        aria-label="More info"
      >
        i
      </button>
      {show && (
        <span className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-welly-gray-800 text-white text-xs rounded-lg px-3 py-2 w-52 z-50 shadow-lg">
          {text}
          <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-welly-gray-800" />
        </span>
      )}
    </span>
  )
}
