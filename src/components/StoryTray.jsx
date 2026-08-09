import { memo } from 'react'

function StoryTray({ users, onOpenStory, isUserFullySeen }) {
  return (
    <div
      className="flex gap-3.5 px-4 py-4 overflow-x-auto overflow-y-hidden shrink-0 border-b border-ig-border scrollbar-none"
      role="list"
      aria-label="Stories"
    >
      {users.map((user, index) => {
        const seen = isUserFullySeen(user)
        return (
          <button
            key={user.id}
            className="flex flex-col items-center gap-1.5 cursor-pointer shrink-0 border-none bg-transparent p-0"
            role="listitem"
            aria-label={`View ${user.username}'s story`}
            onClick={() => onOpenStory(index)}
          >
            <div
              className={`relative w-[78px] h-[78px] rounded-full flex items-center justify-center transition-transform duration-150 active:scale-[0.92] ${
                seen ? 'avatar-ring-seen' : 'avatar-ring-gradient'
              }`}
            >
              <div className="w-[72px] h-[72px] rounded-full bg-ig-bg flex items-center justify-center relative z-[1]">
                <img
                  className="w-[68px] h-[68px] rounded-full object-cover"
                  src={user.avatarUrl}
                  alt={user.username}
                  loading="lazy"
                />
              </div>
            </div>
            <span className="text-[11px] text-ig-secondary max-w-[78px] text-center overflow-hidden text-ellipsis whitespace-nowrap">
              {user.username}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default memo(StoryTray)
