// src/features/users/components/UserAvatar.tsx

/**
 * Round avatar with the first letter of the user's name.
 * It is decorative (the name is always shown as text next to it), so it is hidden from screen readers.
 */

type AvatarSize = 'md' | 'lg'
type AvatarTone = 'soft' | 'navy'

interface UserAvatarProps {
  name: string
  size?: AvatarSize
  // "soft" for white cards, "navy" for the orange profile card.
  tone?: AvatarTone
  className?: string
}

// Full class names are written out so Tailwind can find them in the source.
const SIZE_STYLES: Record<AvatarSize, string> = {
  md: 'h-11 w-11 text-lg',
  lg: 'h-20 w-20 text-3xl',
}

const TONE_STYLES: Record<AvatarTone, string> = {
  soft: 'bg-jetak-orange-soft text-jetak-navy',
  navy: 'bg-jetak-navy text-jetak-orange',
}

// First visible character of the name (Array.from keeps non-Latin letters and emoji whole).
function getInitial(name: string): string {
  const first = Array.from(name.trim())[0]
  return first === undefined ? '?' : first.toLocaleUpperCase()
}

export function UserAvatar({ name, size = 'md', tone = 'soft', className = '' }: UserAvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-bold ${SIZE_STYLES[size]} ${TONE_STYLES[tone]} ${className}`}
    >
      {getInitial(name)}
    </div>
  )
}