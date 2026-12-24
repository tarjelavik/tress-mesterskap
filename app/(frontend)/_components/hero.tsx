import Image, { getImageProps } from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { urlForImage } from "@/lib/sanity.image"
import DitheredPhoto from "./dithered-photo"

const HERO_IMAGE =
  "image-06b1853863162efbac6af984f344224b7902e4c9-4032x3024-jpg"

export default function Hero({ since }: { since: number | null }) {
  // Same-origin URL for the shader: it needs CORS to read the pixels, and going
  // through the Next image endpoint avoids depending on Sanity's allowed origins.
  const {
    props: { src: ditherSrc },
  } = getImageProps({
    src: urlForImage(HERO_IMAGE).width(1600).height(800).fit("crop").url(),
    alt: "",
    width: 1600,
    height: 800,
  })

  return (
    <section className="relative isolate flex min-h-[360px] items-end overflow-hidden rounded-2xl text-white md:min-h-[460px]">
      <Image
        src={urlForImage(HERO_IMAGE).width(1800).height(900).fit("crop").url()}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="-z-20 absolute inset-0">
        <DitheredPhoto src={ditherSrc} />
      </div>
      {/* The dither is already two-colour, so only a light shade for the text. */}
      <div className="-z-10 absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
      <div className="-z-10 absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-transparent" />

      <div className="w-full max-w-2xl space-y-4 p-6 md:p-12">
        <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.25em] text-amber-100 uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]">
          <span className="h-px w-10 bg-amber-100/70" />
          Vaksdal{since ? ` · siden ${since}` : ""}
        </p>
        <h1 className="text-6xl font-extrabold tracking-tighter drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] md:text-8xl">
          VM i <span className="text-amber-100">tress</span>
        </h1>
        <p className="max-w-xl text-lg font-medium text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)] md:text-2xl">
          Vaksdals-mesterskapet i tress. Det tar aldri slutt!
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button
            asChild
            className="bg-white text-neutral-900 hover:bg-white/90"
          >
            <Link href="/leaderboard">Resultatlisten</Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/matches">Alle spill →</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
