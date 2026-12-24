"use client"

import { CaretSortIcon, CheckIcon } from "@radix-ui/react-icons"
import { SlidersHorizontal } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { type ReactNode, useState, useTransition } from "react"
import { cn } from "@/components/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  hasActiveFilters,
  type MatchFilters,
  type MatchSort,
  matchFiltersToSearch,
} from "@/lib/matchFilters"

type PlayerOption = { _id: string; name: string | null }

const ALL = "all"

export function MatchFilterBar({
  filters,
  years,
  players,
  tournaments,
  total,
}: {
  filters: MatchFilters
  years: string[]
  players: PlayerOption[]
  tournaments: { _id: string; name: string | null }[]
  total: number
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()
  const [sheetOpen, setSheetOpen] = useState(false)

  /** Any filter change starts again from page 1. */
  const update = (change: Partial<MatchFilters>) =>
    startTransition(() => {
      router.push(
        `${pathname}${matchFiltersToSearch({ ...filters, ...change, page: 1 })}`,
        { scroll: false },
      )
    })

  const nameOf = (id: string) =>
    players.find((player) => player._id === id)?.name ?? "Ukjent"
  const tournamentName = (id: string) =>
    tournaments.find((tournament) => tournament._id === id)?.name ?? "Turnering"

  const togglePlayer = (id: string) =>
    update({
      players: filters.players.includes(id)
        ? filters.players.filter((player) => player !== id)
        : [...filters.players, id],
    })

  const reset = () =>
    update({
      year: null,
      players: [],
      winner: null,
      tournament: null,
      sort: "newest",
    })

  // Sort is always visible, so it doesn't count as an "active filter" badge.
  const activeCount =
    (filters.year ? 1 : 0) +
    (filters.tournament ? 1 : 0) +
    (filters.winner ? 1 : 0) +
    filters.players.length

  const yearSelect = (className?: string) => (
    <Select
      value={filters.year ?? ALL}
      onValueChange={(value) => update({ year: value === ALL ? null : value })}
    >
      <SelectTrigger className={className} aria-label="År">
        <SelectValue placeholder="År" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>Alle år</SelectItem>
        {years.map((year) => (
          <SelectItem key={year} value={year}>
            {year}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  const tournamentSelect = (className?: string) => (
    <Select
      value={filters.tournament ?? ALL}
      onValueChange={(value) =>
        update({ tournament: value === ALL ? null : value })
      }
    >
      <SelectTrigger className={className} aria-label="Turnering">
        <SelectValue placeholder="Turnering" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>Alle turneringer</SelectItem>
        {tournaments.map((tournament) => (
          <SelectItem key={tournament._id} value={tournament._id}>
            {tournament.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  const winnerSelect = (className?: string) => (
    <Select
      value={filters.winner ?? ALL}
      onValueChange={(value) =>
        update({ winner: value === ALL ? null : value })
      }
    >
      <SelectTrigger className={className} aria-label="Vinner">
        <SelectValue placeholder="Vinner" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>Alle vinnere</SelectItem>
        {players.map((player) => (
          <SelectItem key={player._id} value={player._id}>
            Vinner: {player.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  const sortSelect = (className?: string) => (
    <Select
      value={filters.sort}
      onValueChange={(value) => update({ sort: value as MatchSort })}
    >
      <SelectTrigger className={className} aria-label="Sortering">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="newest">Nyeste først</SelectItem>
        <SelectItem value="oldest">Eldste først</SelectItem>
      </SelectContent>
    </Select>
  )

  const playerPicker = (className?: string) => (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className={cn("justify-between font-normal", className)}
        >
          {filters.players.length === 0
            ? "Spillere"
            : filters.players.length === 1
              ? nameOf(filters.players[0])
              : `${filters.players.length} spillere`}
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[260px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Søk etter spiller…" />
          <CommandList>
            <CommandEmpty>Ingen spillere funnet</CommandEmpty>
            <CommandGroup heading="Kamper med alle valgte">
              {players.map((player) => {
                const selected = filters.players.includes(player._id)
                return (
                  <CommandItem
                    key={player._id}
                    value={player.name ?? player._id}
                    onSelect={() => togglePlayer(player._id)}
                  >
                    <CheckIcon
                      className={cn(
                        "mr-2 h-4 w-4",
                        selected ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {player.name}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )

  const chip = (
    key: string,
    label: string,
    onRemove: () => void,
    className?: string,
  ) => (
    <Badge key={key} variant="secondary" className={cn("gap-1", className)}>
      {label}
      <button
        type="button"
        aria-label={`Fjern ${label}`}
        className="ml-1 px-1 leading-none hover:text-foreground"
        onClick={onRemove}
      >
        ×
      </button>
    </Badge>
  )

  return (
    <div
      className={cn("space-y-3 transition-opacity", pending && "opacity-60")}
    >
      {/* Phone: one Filter button (with a count) and the sort order */}
      <div className="flex gap-2 lg:hidden">
        <Button
          variant="outline"
          className="flex-1 justify-center gap-2"
          onClick={() => setSheetOpen(true)}
        >
          <SlidersHorizontal className="size-4" />
          Filter
          {activeCount > 0 && (
            <Badge className="h-5 min-w-5 justify-center px-1.5">
              {activeCount}
            </Badge>
          )}
        </Button>
        {sortSelect("flex-1")}
      </div>

      {/* Desktop: all filters inline */}
      <div className="hidden flex-wrap gap-2 lg:flex">
        {yearSelect("w-[140px]")}
        {tournamentSelect("w-[210px]")}
        {playerPicker("w-[190px]")}
        {winnerSelect("w-[190px]")}
        {sortSelect("w-[150px]")}
      </div>

      <div className="flex min-h-7 flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>
          {total} {total === 1 ? "kamp" : "kamper"}
        </span>
        {filters.year &&
          chip("year", filters.year, () => update({ year: null }), "lg:hidden")}
        {filters.tournament &&
          chip(
            "tournament",
            tournamentName(filters.tournament),
            () => update({ tournament: null }),
            "lg:hidden",
          )}
        {filters.winner &&
          chip(
            "winner",
            `Vinner: ${nameOf(filters.winner)}`,
            () => update({ winner: null }),
            "lg:hidden",
          )}
        {filters.players.map((id) =>
          chip(`player-${id}`, nameOf(id), () => togglePlayer(id)),
        )}
        {hasActiveFilters(filters) && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2"
            onClick={reset}
          >
            Nullstill
          </Button>
        )}
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filtrer kamper</SheetTitle>
            <SheetDescription>
              {total} {total === 1 ? "kamp" : "kamper"} passer
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <Field label="År">{yearSelect("w-full")}</Field>
            <Field label="Turnering">{tournamentSelect("w-full")}</Field>
            <Field label="Spillere (alle må ha vært med)">
              {playerPicker("w-full")}
            </Field>
            <Field label="Vinner">{winnerSelect("w-full")}</Field>
          </div>
          <SheetFooter className="flex-row gap-2">
            <Button
              variant="outline"
              className="flex-1"
              disabled={!hasActiveFilters(filters)}
              onClick={reset}
            >
              Nullstill
            </Button>
            <Button className="flex-1" onClick={() => setSheetOpen(false)}>
              Vis {total} {total === 1 ? "kamp" : "kamper"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      {children}
    </div>
  )
}
