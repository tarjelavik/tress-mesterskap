import Link from "next/link"
import { CenteredMessage } from "@/components/page"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <CenteredMessage
      title="Fant ikke siden"
      description="Spilleren, turneringen eller året finnes ikke, eller lenken er gammel."
      actions={
        <>
          <Button asChild>
            <Link href="/">Til forsiden</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/leaderboard">Resultatlisten</Link>
          </Button>
        </>
      }
    />
  )
}
