import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { urlForImage } from "@/lib/sanity.image"

const HERO_IMAGE =
  "image-06b1853863162efbac6af984f344224b7902e4c9-4032x3024-jpg"

export default function Hero({ since }: { since: number | null }) {
  return (
    <section className="relative isolate flex min-h-[340px] items-end overflow-hidden rounded-2xl text-white md:min-h-[420px]">
      <Image
        src={urlForImage(HERO_IMAGE).width(1800).height(900).fit("crop").url()}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      {/* Let the photo show; only darken enough to read the text. */}
      <div className="-z-10 absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/5" />
      <div className="-z-10 absolute inset-0 bg-gradient-to-r from-black/50 via-black/10 to-transparent" />

      <div className="w-full max-w-2xl space-y-4 p-6 md:p-12">
        <p className="text-xs font-medium tracking-[0.2em] text-white/70 uppercase">
          Vaksdal{since ? ` · siden ${since}` : ""}
        </p>
        <h1 className="text-5xl font-semibold tracking-tight md:text-6xl">
          VM i tress
        </h1>
        <p className="text-base text-white/80 md:text-lg">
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
