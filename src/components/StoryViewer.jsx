import { useState, useEffect, useRef, useCallback } from 'react'

const STORY_DURATION = 5000
const TICK_INTERVAL = 50

export default function StoryViewer({
  users,
  userIndex,
  storyIndex,
  onClose,
  onNavigate,
  onMarkSeen,
}) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [headerHidden, setHeaderHidden] = useState(false)

  const timerRef = useRef(null)
  const startTimeRef = useRef(0)
  const elapsedRef = useRef(0)
  const pauseTimeRef = useRef(0)

  const currentUser = users[userIndex]
  const currentStory = currentUser?.stories[storyIndex]

  useEffect(() => {
    setImageLoaded(false)
    setProgress(0)
    elapsedRef.current = 0
    startTimeRef.current = 0

    return () => {
      if (timerRef.current) {
        cancelAnimationFrame(timerRef.current)
        timerRef.current = null
      }
    }
  }, [userIndex, storyIndex])

  useEffect(() => {
    if (currentUser && currentStory) {
      onMarkSeen(currentUser.id, currentStory.id)
    }
  }, [currentUser, currentStory, onMarkSeen])

  const tick = useCallback(() => {
    const now = performance.now()
    const elapsed = elapsedRef.current + (now - startTimeRef.current)

    if (elapsed >= STORY_DURATION) {
      setProgress(100)
      onNavigate('next')
      return
    }

    setProgress((elapsed / STORY_DURATION) * 100)
    timerRef.current = requestAnimationFrame(tick)
  }, [onNavigate])

  useEffect(() => {
    if (!imageLoaded || isPaused) return

    startTimeRef.current = performance.now()
    timerRef.current = requestAnimationFrame(tick)

    return () => {
      if (timerRef.current) {
        cancelAnimationFrame(timerRef.current)
        timerRef.current = null
      }
      elapsedRef.current += performance.now() - startTimeRef.current
    }
  }, [imageLoaded, isPaused, tick])

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true)
  }, [])

  const handlePauseStart = useCallback(() => {
    setIsPaused(true)
    setHeaderHidden(true)
    pauseTimeRef.current = performance.now()
  }, [])

  const handlePauseEnd = useCallback(() => {
    setIsPaused(false)
    setHeaderHidden(false)
  }, [])

  const handleTapPrev = useCallback(
    (e) => {
      e.preventDefault()
      onNavigate('prev')
    },
    [onNavigate]
  )

  const handleTapNext = useCallback(
    (e) => {
      e.preventDefault()
      onNavigate('next')
    },
    [onNavigate]
  )

  if (!currentUser || !currentStory) return null

  const storyCount = currentUser.stories.length

  return (
    <div className="story-viewer-overlay" role="dialog" aria-label="Story viewer">
      <div className="story-viewer-image-container">
        {!imageLoaded && (
          <div className="story-loading-spinner">
            <div className="spinner" />
          </div>
        )}
        <img
          key={currentStory.id}
          className="story-viewer-image"
          src={currentStory.imageUrl}
          alt={`Story by ${currentUser.username}`}
          onLoad={handleImageLoad}
          style={{ opacity: imageLoaded ? 1 : 0 }}
        />
      </div>

      <div className={`story-viewer-header ${headerHidden ? 'story-viewer-header--hidden' : ''}`}>
        <div className="progress-bar-container">
          {Array.from({ length: storyCount }, (_, i) => {
            let fillWidth
            if (i < storyIndex) {
              fillWidth = 100
            } else if (i === storyIndex) {
              fillWidth = progress
            } else {
              fillWidth = 0
            }

            return (
              <div key={i} className="progress-segment">
                <div
                  className={`progress-segment-fill ${i === storyIndex ? 'progress-segment-fill--animating' : ''}`}
                  style={{ width: `${fillWidth}%` }}
                />
              </div>
            )
          })}
        </div>

        <div className="story-viewer-user-info">
          <img
            className="story-viewer-avatar"
            src={currentUser.avatarUrl}
            alt={currentUser.username}
          />
          <span className="story-viewer-username">{currentUser.username}</span>
          <span className="story-viewer-timestamp">{currentStory.timestamp}</span>
          <button
            className="story-viewer-close"
            onClick={onClose}
            aria-label="Close story viewer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      <div className="story-viewer-touch-zones">
        <div
          className="touch-zone-prev"
          onClick={handleTapPrev}
          onMouseDown={handlePauseStart}
          onMouseUp={handlePauseEnd}
          onMouseLeave={handlePauseEnd}
          onTouchStart={handlePauseStart}
          onTouchEnd={handlePauseEnd}
        />
        <div
          className="touch-zone-next"
          onClick={handleTapNext}
          onMouseDown={handlePauseStart}
          onMouseUp={handlePauseEnd}
          onMouseLeave={handlePauseEnd}
          onTouchStart={handlePauseStart}
          onTouchEnd={handlePauseEnd}
        />
      </div>
    </div>
  )
}
