"use client"

import { CaretSortIcon, CheckIcon } from "@radix-ui/react-icons"
import { usePathname, useRouter } from "next/navigation"
import { useTransition } from "react"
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

  const togglePlayer = (id: string) =>
    update({
      players: filters.players.includes(id)
        ? filters.players.filter((player) => player !== id)
        : [...filters.players, id],
    })

  return (
    <div
      className={cn("space-y-3 transition-opacity", pending && "opacity-60")}
    >
      <div className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap">
        <Select
          value={filters.year ?? ALL}
          onValueChange={(value) =>
            update({ year: value === ALL ? null : value })
          }
        >
          <SelectTrigger className="lg:w-[150px]" aria-label="År">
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

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              className="justify-between font-normal lg:w-[200px]"
            >
              {filters.players.length === 0
                ? "Spillere"
                : filters.players.length === 1
                  ? nameOf(filters.players[0])
                  : `${filters.players.length} spillere`}
              <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[240px] p-0" align="start">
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

        <Select
          value={filters.winner ?? ALL}
          onValueChange={(value) =>
            update({ winner: value === ALL ? null : value })
          }
        >
          <SelectTrigger className="lg:w-[190px]" aria-label="Vinner">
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

        <Select
          value={filters.tournament ?? ALL}
          onValueChange={(value) =>
            update({ tournament: value === ALL ? null : value })
          }
        >
          <SelectTrigger
            className="col-span-2 lg:w-[210px]"
            aria-label="Turnering"
          >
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

        <Select
          value={filters.sort}
          onValueChange={(value) => update({ sort: value as MatchSort })}
        >
          <SelectTrigger className="lg:w-[150px]" aria-label="Sortering">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Nyeste først</SelectItem>
            <SelectItem value="oldest">Eldste først</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex min-h-7 flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>
          {total} {total === 1 ? "kamp" : "kamper"}
        </span>
        {filters.players.map((id) => (
          <Badge key={id} variant="secondary" className="gap-1">
            {nameOf(id)}
            <button
              type="button"
              aria-label={`Fjern ${nameOf(id)}`}
              className="ml-1 leading-none hover:text-foreground"
              onClick={() => togglePlayer(id)}
            >
              ×
            </button>
          </Badge>
        ))}
        {hasActiveFilters(filters) && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2"
            onClick={() =>
              update({
                year: null,
                players: [],
                winner: null,
                tournament: null,
                sort: "newest",
              })
            }
          >
            Nullstill
          </Button>
        )}
      </div>
    </div>
  )
}
