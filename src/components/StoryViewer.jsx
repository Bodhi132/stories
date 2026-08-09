import { useState, useEffect, useRef, useCallback } from 'react'

const STORY_DURATION = 5000
const HOLD_THRESHOLD = 150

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
  const [restartCounter, setRestartCounter] = useState(0)

  const imgRef = useRef(null)
  const rafRef = useRef(null)
  const startTimeRef = useRef(0)
  const elapsedBeforePauseRef = useRef(0)
  const holdTimerRef = useRef(null)
  const isHoldingRef = useRef(false)
  const versionRef = useRef(0)

  const currentUser = users[userIndex]
  const currentStory = currentUser?.stories[storyIndex]

  useEffect(() => {
    versionRef.current += 1
    cancelAnimationFrame(rafRef.current)
    setImageLoaded(false)
    setProgress(0)
    setIsPaused(false)
    setHeaderHidden(false)
    elapsedBeforePauseRef.current = 0
    isHoldingRef.current = false
    clearTimeout(holdTimerRef.current)
  }, [userIndex, storyIndex])

  useEffect(() => {
    if (currentUser && currentStory) {
      onMarkSeen(currentUser.id, currentStory.id)
    }
  }, [currentUser, currentStory, onMarkSeen])

  useEffect(() => {
    if (!imageLoaded || isPaused) return

    const version = versionRef.current
    startTimeRef.current = performance.now()

    const tick = () => {
      if (versionRef.current !== version) return

      const elapsed =
        elapsedBeforePauseRef.current +
        (performance.now() - startTimeRef.current)

      if (elapsed >= STORY_DURATION) {
        setProgress(100)
        onNavigate('next')
        return
      }

      setProgress((elapsed / STORY_DURATION) * 100)
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      if (versionRef.current === version) {
        elapsedBeforePauseRef.current +=
          performance.now() - startTimeRef.current
      }
    }
  }, [imageLoaded, isPaused, onNavigate, restartCounter])

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true)
  }, [])

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete) {
      setImageLoaded(true)
    }
  }, [currentStory])

  const handlePointerDown = useCallback(() => {
    if (!imageLoaded) return
    isHoldingRef.current = false
    holdTimerRef.current = setTimeout(() => {
      isHoldingRef.current = true
      setIsPaused(true)
      setHeaderHidden(true)
    }, HOLD_THRESHOLD)
  }, [imageLoaded])

  const handlePointerUp = useCallback(
    (direction) => {
      if (!imageLoaded) return
      clearTimeout(holdTimerRef.current)

      if (isHoldingRef.current) {
        isHoldingRef.current = false
        setIsPaused(false)
        setHeaderHidden(false)
      } else {
        if (direction === 'prev' && userIndex === 0 && storyIndex === 0) {
          versionRef.current += 1
          cancelAnimationFrame(rafRef.current)
          setProgress(0)
          elapsedBeforePauseRef.current = 0
          setRestartCounter((c) => c + 1)
        } else {
          cancelAnimationFrame(rafRef.current)
          onNavigate(direction)
        }
      }
    },
    [onNavigate, imageLoaded, userIndex, storyIndex]
  )

  const handlePointerCancel = useCallback(() => {
    clearTimeout(holdTimerRef.current)
    if (isHoldingRef.current) {
      isHoldingRef.current = false
      setIsPaused(false)
      setHeaderHidden(false)
    }
  }, [])

  if (!currentUser || !currentStory) return null

  const storyCount = currentUser.stories.length

  return (
    <div
      className="fixed inset-0 z-[1000] bg-black flex flex-col animate-viewer-in"
      role="dialog"
      aria-label="Story viewer"
    >
      <div className="absolute inset-0 flex items-center justify-center bg-black">
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center z-[3] bg-black">
            <div className="w-9 h-9 border-3 border-white/15 border-t-white rounded-full animate-spin" />
          </div>
        )}
        <img
          ref={imgRef}
          key={currentStory.id}
          className="w-full h-full object-cover block"
          src={currentStory.imageUrl}
          alt={`Story by ${currentUser.username}`}
          onLoad={handleImageLoad}
          style={{ opacity: imageLoaded ? 1 : 0 }}
        />
      </div>

      <div
        className={`absolute top-0 left-0 right-0 z-10 px-3 pt-2 pb-3 bg-gradient-to-b from-black/60 to-transparent transition-opacity duration-200 ${
          headerHidden ? 'opacity-0 pointer-events-none' : ''
        }`}
      >
        <div className="flex gap-[3px] mb-2.5">
          {Array.from({ length: storyCount }, (_, i) => {
            let fillWidth
            if (i < storyIndex) fillWidth = 100
            else if (i === storyIndex) fillWidth = progress
            else fillWidth = 0

            return (
              <div
                key={`${currentUser.id}-${i}`}
                className="flex-1 h-[2.5px] bg-white/35 rounded-sm overflow-hidden"
              >
                <div
                  className={`h-full bg-white rounded-sm ${
                    i === storyIndex && progress > 0
                      ? 'transition-[width] duration-100 ease-linear'
                      : ''
                  }`}
                  style={{ width: `${fillWidth}%` }}
                />
              </div>
            )
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <img
            className="w-9 h-9 rounded-full object-cover border-2 border-white/30"
            src={currentUser.avatarUrl}
            alt={currentUser.username}
          />
          <span className="text-sm font-semibold text-white">
            {currentUser.username}
          </span>
          <span className="text-xs text-white/60 ml-0.5">
            {currentStory.timestamp}
          </span>
          <button
            className="ml-auto bg-transparent border-none text-white cursor-pointer p-2 flex items-center justify-center rounded-full active:bg-white/15 transition-colors"
            onClick={onClose}
            aria-label="Close story viewer"
          >
            <svg
              className="w-6 h-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      <div className="absolute inset-0 z-[5] flex select-none">
        <div
          className="w-1/2 h-full cursor-pointer"
          onPointerDown={handlePointerDown}
          onPointerUp={() => handlePointerUp('prev')}
          onPointerLeave={handlePointerCancel}
          onPointerCancel={handlePointerCancel}
          onContextMenu={(e) => e.preventDefault()}
        />
        <div
          className="w-1/2 h-full cursor-pointer"
          onPointerDown={handlePointerDown}
          onPointerUp={() => handlePointerUp('next')}
          onPointerLeave={handlePointerCancel}
          onPointerCancel={handlePointerCancel}
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>
    </div>
  )
}
