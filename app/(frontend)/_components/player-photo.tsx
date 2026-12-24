import type { SanityImageSource } from "@sanity/image-url"
import Image from "next/image"
import { cn } from "@/components/lib/utils"
import { urlForImage } from "@/lib/sanity.image"

const initials = (name: string | null) =>
  (name ?? "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

/** A round player photo, or their initials when there is no photo. */
export default function PlayerPhoto({
  name,
  image,
  size,
  className,
}: {
  name: string | null
  image?: SanityImageSource | null
  /** Pixel size of the circle. */
  size: number
  className?: string
}) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full bg-muted",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {image ? (
        <Image
          src={urlForImage(image)
            .width(size * 2)
            .height(size * 2)
            .fit("crop")
            .url()}
          alt={name ?? ""}
          width={size}
          height={size}
          className="size-full object-cover"
        />
      ) : (
        <div
          className="flex size-full items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-600 font-semibold text-white"
          style={{ fontSize: size * 0.36 }}
        >
          {initials(name)}
        </div>
      )}
    </div>
  )
}
