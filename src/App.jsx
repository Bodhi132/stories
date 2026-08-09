import { useState, useCallback } from 'react'
import storyData from './data/stories.json'
import StoryTray from './components/StoryTray.jsx'
import StoryViewer from './components/StoryViewer.jsx'

export default function App() {
  const [viewerState, setViewerState] = useState(null)
  const [seenStories, setSeenStories] = useState({})

  const handleOpenStory = useCallback((userIndex) => {
    setViewerState({ userIndex, storyIndex: 0 })
  }, [])

  const handleMarkSeen = useCallback((userId, storyId) => {
    setSeenStories((prev) => {
      const userSeen = prev[userId] || new Set()
      if (userSeen.has?.(storyId) || (prev[userId] && prev[userId][storyId])) return prev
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

  const handleNavigate = useCallback(
    (direction) => {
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
    },
    []
  )

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-logo">Instagram</h1>
      </header>

      <StoryTray
        users={storyData}
        onOpenStory={handleOpenStory}
        isUserFullySeen={isUserFullySeen}
      />

      <div className="feed-placeholder">
        <div className="feed-placeholder-icon">
          <svg fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
            />
          </svg>
        </div>
        <p className="feed-placeholder-text">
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
