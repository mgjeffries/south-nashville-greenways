import { useState, useRef, useCallback, useEffect } from 'react'
import { ChevronsLeftRight, Maximize2, Minimize2 } from 'lucide-react'

interface ImageComparisonProps {
  leftSrc: string
  leftAlt: string
  rightSrc: string
  rightAlt: string
  caption?: string
}

export default function ImageComparison({ leftSrc, leftAlt, rightSrc, rightAlt, caption }: ImageComparisonProps) {
  const [position, setPosition] = useState(50)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)

  useEffect(() => {
    if (!isFullscreen) return

    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsFullscreen(false)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isFullscreen])

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
    setPosition((x / rect.width) * 100)
  }, [])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging.current) return
    updatePosition(e.clientX)
  }, [updatePosition])

  const handleMouseUp = useCallback(() => {
    isDragging.current = false
    document.removeEventListener('mousemove', handleMouseMove)
  }, [handleMouseMove])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    isDragging.current = true
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp, { once: true })
  }, [handleMouseMove, handleMouseUp])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault()
    updatePosition(e.touches[0].clientX)
  }, [updatePosition])

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    updatePosition(e.touches[0].clientX)
  }, [updatePosition])

  return (
    <figure
      className={`image-comparison${isFullscreen ? ' image-comparison-fullscreen' : ''}`}
      role={isFullscreen ? 'dialog' : undefined}
      aria-modal={isFullscreen || undefined}
      aria-label={isFullscreen ? 'Image comparison' : undefined}
      tabIndex={isFullscreen ? -1 : undefined}
      onClick={(event) => {
        if (event.target === event.currentTarget) setIsFullscreen(false)
      }}
    >
      <div className="image-comparison-controls">
        <button
          className="image-comparison-fullscreen-toggle"
          type="button"
          aria-label={isFullscreen ? 'Exit full screen comparison' : 'View comparison full screen'}
          aria-expanded={isFullscreen}
          onClick={() => setIsFullscreen((current) => !current)}
        >
          {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
        </button>
      </div>
      <div className="image-comparison-container" ref={containerRef} onClick={(event) => event.stopPropagation()}>
        <img className="image-comparison-img" src={rightSrc} alt={rightAlt} />
        <img
          className="image-comparison-img image-comparison-overlay"
          src={leftSrc}
          alt={leftAlt}
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        />
        <div
          className="image-comparison-divider"
          style={{ left: `${position}%` }}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
        >
          <div className="image-comparison-handle"><ChevronsLeftRight size={20} /></div>
        </div>
      </div>
      {caption && <figcaption className="image-comparison-caption">{caption}</figcaption>}
    </figure>
  )
}
