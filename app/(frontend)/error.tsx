"use client"

import Link from "next/link"
import { PageHeader, PageShell } from "@/components/page"
import { Button } from "@/components/ui/button"

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <PageShell className="pt-8">
      <PageHeader
        title="Noe gikk galt"
        description="Siden kunne ikke vises. Prøv igjen, eller gå tilbake til forsiden."
        actions={
          <div className="flex gap-2">
            <Button onClick={reset}>Prøv igjen</Button>
            <Button asChild variant="outline">
              <Link href="/">Til forsiden</Link>
            </Button>
          </div>
        }
      />
    </PageShell>
  )
}
