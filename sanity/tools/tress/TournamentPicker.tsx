import { Select, Stack } from "@sanity/ui"
import type { TournamentOption } from "./matchStore"
import { SectionLabel } from "./ui"

/** Choose which tournament a match belongs to, or none. */
export function TournamentPicker({
  tournaments,
  value,
  onChange,
  disabled,
}: {
  tournaments: readonly TournamentOption[]
  value: string | null
  onChange: (tournamentId: string | null) => void
  disabled?: boolean
}) {
  if (tournaments.length === 0) return null

  return (
    <Stack gap={3}>
      <SectionLabel>Turnering</SectionLabel>
      <Select
        fontSize={2}
        padding={3}
        value={value ?? ""}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.value || null)}
      >
        <option value="">Ingen turnering</option>
        {tournaments.map((tournament) => (
          <option key={tournament._id} value={tournament._id}>
            {tournament.name}
          </option>
        ))}
      </Select>
    </Stack>
  )
}
