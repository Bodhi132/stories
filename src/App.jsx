import { useState, useEffect, useCallback } from 'react'
import storyData from './data/stories.json'
import StoryTray from './components/StoryTray.jsx'
import StoryViewer from './components/StoryViewer.jsx'

export default function App() {
  const [viewerState, setViewerState] = useState(null)
  const [seenStories, setSeenStories] = useState(() => {
    try {
      const saved = localStorage.getItem('ig_seen_stories')
      return saved ? JSON.parse(saved) : {}
    } catch (e) {
      return {}
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('ig_seen_stories', JSON.stringify(seenStories))
    } catch (e) {
      // Ignore write errors
    }
  }, [seenStories])

  const handleOpenStory = useCallback((userIndex) => {
    const user = storyData[userIndex]
    const userSeen = seenStories[user.id] || {}
    let firstUnseenIndex = user.stories.findIndex((s) => !userSeen[s.id])
    if (firstUnseenIndex === -1) firstUnseenIndex = 0

    setViewerState({ userIndex, storyIndex: firstUnseenIndex })
  }, [seenStories])

  const handleMarkSeen = useCallback((userId, storyId) => {
    setSeenStories((prev) => {
      if (prev[userId]?.[storyId]) return prev
      return {
        ...prev,
        [userId]: { ...(prev[userId] || {}), [storyId]: true },
      }
    })
  }, [])

  const isUserFullySeen = useCallback(
    (user) => {
      const userSeen = seenStories[user.id]
      if (!userSeen) return false
      return user.stories.every((s) => userSeen[s.id])
    },
    [seenStories]
  )

  const handleClose = useCallback(() => {
    setViewerState(null)
  }, [])

  const handleNavigate = useCallback((direction) => {
    setViewerState((prev) => {
      if (!prev) return null
      const currentUser = storyData[prev.userIndex]

      if (direction === 'next') {
        if (prev.storyIndex < currentUser.stories.length - 1) {
          return { ...prev, storyIndex: prev.storyIndex + 1 }
        }
        if (prev.userIndex < storyData.length - 1) {
          return { userIndex: prev.userIndex + 1, storyIndex: 0 }
        }
        return null
      }

      if (direction === 'prev') {
        if (prev.storyIndex > 0) {
          return { ...prev, storyIndex: prev.storyIndex - 1 }
        }
        if (prev.userIndex > 0) {
          const prevUser = storyData[prev.userIndex - 1]
          return {
            userIndex: prev.userIndex - 1,
            storyIndex: prevUser.stories.length - 1,
          }
        }
        return prev
      }

      return prev
    })
  }, [])

  return (
    <div className="max-w-[480px] mx-auto h-full flex flex-col bg-ig-bg relative">
      <header className="flex items-center justify-center px-4 py-3.5 border-b border-ig-border shrink-0">
        <h1 className="text-[22px] font-bold tracking-tight bg-gradient-to-r from-[#f09433] via-[#dc2743] to-[#bc1888] bg-clip-text text-transparent">
          Instagram
        </h1>
      </header>

      <StoryTray
        users={storyData}
        onOpenStory={handleOpenStory}
        isUserFullySeen={isUserFullySeen}
      />

      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-10 opacity-40">
        <div className="w-16 h-16 rounded-full border-2 border-ig-secondary flex items-center justify-center">
          <svg className="w-7 h-7 stroke-ig-secondary" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
            />
          </svg>
        </div>
        <p className="text-sm text-ig-secondary text-center leading-relaxed">
          Tap a story above to begin viewing
        </p>
      </div>

      {viewerState && (
        <StoryViewer
          users={storyData}
          userIndex={viewerState.userIndex}
          storyIndex={viewerState.storyIndex}
          onClose={handleClose}
          onNavigate={handleNavigate}
          onMarkSeen={handleMarkSeen}
        />
      )}
    </div>
  )
}
