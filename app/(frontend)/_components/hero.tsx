import { Club, Diamond, Heart, SpadeIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { urlForImage } from "@/lib/sanity.image"

const HERO_IMAGE =
  "image-669ec6af69d5b289c7812b8cb6b5b5690cf7b166-4032x3024-jpg"

export default function Hero({ since }: { since: number | null }) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl text-white shadow-lg">
      <Image
        src={urlForImage(HERO_IMAGE).width(1800).height(800).fit("crop").url()}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="-z-10 absolute inset-0 bg-gradient-to-br from-emerald-950/95 via-emerald-900/80 to-teal-700/40" />

      {/* Card suits, big and faint */}
      <SpadeIcon
        aria-hidden
        className="-z-10 absolute -top-6 right-10 size-44 rotate-12 text-white/10"
      />
      <Heart
        aria-hidden
        className="-z-10 absolute right-44 bottom-4 size-24 -rotate-12 text-white/10"
      />
      <Club
        aria-hidden
        className="-z-10 absolute right-4 bottom-10 size-32 rotate-6 text-white/10"
      />
      <Diamond
        aria-hidden
        className="-z-10 absolute top-8 right-64 hidden size-16 rotate-12 text-white/10 md:block"
      />

      <div className="max-w-2xl space-y-5 p-8 md:p-14">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium tracking-wide backdrop-blur">
          <SpadeIcon className="size-3.5" />
          Vaksdal{since ? ` · siden ${since}` : ""}
        </span>
        <h1 className="text-5xl font-extrabold tracking-tight md:text-7xl">
          VM i{" "}
          <span className="bg-gradient-to-r from-amber-200 to-amber-400 bg-clip-text text-transparent">
            tress
          </span>
        </h1>
        <p className="text-lg text-white/85 md:text-xl">
          Vaksdals-mesterskapet i tress. Det tar aldri slutt!
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button
            asChild
            size="lg"
            className="bg-white text-emerald-950 hover:bg-white/90"
          >
            <Link href="/leaderboard">Resultatlisten</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/matches">Alle spill</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
