/**
 * src/components/rooms/MemberAvatar.jsx
 * --------------------------------------
 * Renders a user avatar in three stages:
 *   1. Telegram CDN photo_url   (from initData.user.photo_url)
 *   2. DiceBear pixel-art SVG   (free, no API key, deterministic per username)
 *   3. Initials in a coloured div (if both images fail somehow)
 *
 * Props:
 *   user  — { display_name?, username?, photo_url? }
 *   size  — 'xs' | 'sm' | 'md' | 'lg'   default: 'md'
 *   showOnlineDot — boolean               default: true
 */

const SIZE = {
  xs: 'w-6 h-6 text-[9px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
};

export function MemberAvatar({ user, size = 'md', showOnlineDot = true }) {
  const seed     = encodeURIComponent(user.username ?? user.display_name ?? 'anon');
  const dicebear = `https://api.dicebear.com/7.x/pixel-art/svg?seed=${seed}`;
  const initials = (user.display_name ?? user.username ?? 'A')[0].toUpperCase();

  // Primary src: Telegram photo_url. On error, swap to DiceBear.
  const primarySrc = user.photo_url ?? dicebear;

  return (
    <div className={`relative flex-shrink-0 rounded-full overflow-hidden ${SIZE[size]} bg-white/10`}>
      <img
        src={primarySrc}
        alt={user.display_name ?? user.username ?? 'User'}
        className="w-full h-full object-cover"
        onError={(e) => {
          // Telegram photo expired or unavailable → fall back to DiceBear
          if (e.currentTarget.src !== dicebear) {
            e.currentTarget.src = dicebear;
          } else {
            // DiceBear also failed (offline?) → hide img, show initials
            e.currentTarget.style.display = 'none';
          }
        }}
        loading="lazy"
      />
      {/* Initials shown behind the img (visible only when img is hidden) */}
      <span
        aria-hidden
        className="absolute inset-0 flex items-center justify-center font-bold opacity-60"
      >
        {initials}
      </span>

      {showOnlineDot && (
        <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-green-400 border border-black/50" />
      )}
    </div>
  );
}
