"use client"

import { CaretSortIcon, CheckIcon } from "@radix-ui/react-icons"
import { useRouter, useSelectedLayoutSegment } from "next/navigation"
import { useState } from "react"
import { cn } from "@/components/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

const ALL_YEARS = "all"

export default function YearSwitcher({ years }: { years: string[] }) {
  const router = useRouter()
  const segment = useSelectedLayoutSegment()
  const [open, setOpen] = useState(false)

  const active = segment && /^\d{4}$/.test(segment) ? segment : ALL_YEARS
  const options = [
    { value: ALL_YEARS, label: "Sammenlagt for alle år", href: "/leaderboard" },
    ...[...years]
      .sort()
      .reverse()
      .map((year) => ({
        value: year,
        label: year,
        href: `/leaderboard/${year}`,
      })),
  ]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label="Velg år"
          className="w-[210px] justify-between"
        >
          {options.find((option) => option.value === active)?.label}
          <CaretSortIcon className="ml-auto h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[210px] p-0" align="start">
        <Command>
          <CommandList>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => {
                    setOpen(false)
                    if (option.value !== active) router.push(option.href)
                  }}
                >
                  <CheckIcon
                    className={cn(
                      "mr-2 h-4 w-4",
                      option.value === active ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
