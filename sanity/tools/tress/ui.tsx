import { Avatar, Label } from "@sanity/ui"
import type { ReactNode } from "react"

/** Small, muted section heading in the Studio's own style. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <Label size={0} muted>
      {children}
    </Label>
  )
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

export function PlayerAvatar({
  name,
  imageUrl,
  size = 1,
}: {
  name: string
  imageUrl?: string
  size?: 0 | 1 | 2
}) {
  return (
    <Avatar
      size={size}
      src={imageUrl}
      initials={initialsOf(name)}
      title={name}
      color="blue"
    />
  )
}
