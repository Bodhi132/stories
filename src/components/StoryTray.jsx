import { memo } from 'react'

function StoryTray({ users, onOpenStory, isUserFullySeen }) {
  return (
    <div className="story-tray" role="list" aria-label="Stories">
      {users.map((user, index) => {
        const seen = isUserFullySeen(user)
        return (
          <button
            key={user.id}
            className="story-tray-item"
            role="listitem"
            aria-label={`View ${user.username}'s story`}
            onClick={() => onOpenStory(index)}
          >
            <div className={`avatar-ring ${seen ? 'avatar-ring--seen' : 'avatar-ring--unseen'}`}>
              <div className="avatar-inner">
                <img
                  className="avatar-img"
                  src={user.avatarUrl}
                  alt={user.username}
                  loading="lazy"
                />
              </div>
            </div>
            <span className="story-tray-username">{user.username}</span>
          </button>
        )
      })}
    </div>
  )
}

export default memo(StoryTray)
