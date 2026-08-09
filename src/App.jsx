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
          Stories
        </h1>
      </header>

      <StoryTray
        users={storyData}
        onOpenStory={handleOpenStory}
        isUserFullySeen={isUserFullySeen}
      />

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
