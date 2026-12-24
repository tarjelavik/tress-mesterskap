import Link from "next/link"
import { PageHeader, PageShell } from "@/components/page"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <PageShell className="pt-8">
      <PageHeader
        title="Fant ikke siden"
        description="Spilleren, turneringen eller året finnes ikke, eller lenken er gammel."
        actions={
          <div className="flex gap-2">
            <Button asChild>
              <Link href="/">Til forsiden</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/leaderboard">Resultatlisten</Link>
            </Button>
          </div>
        }
      />
    </PageShell>
  )
}
