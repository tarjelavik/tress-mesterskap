import { Button, Flex, Stack, Text } from "@sanity/ui"
import type { TournamentOption } from "./matchStore"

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
      <Text weight="semibold">Turnering</Text>
      <Flex gap={2} wrap="wrap">
        <Button
          padding={3}
          mode={value === null ? "default" : "ghost"}
          tone={value === null ? "primary" : "default"}
          selected={value === null}
          disabled={disabled}
          text="Ingen"
          onClick={() => onChange(null)}
        />
        {tournaments.map((tournament) => {
          const selected = value === tournament._id
          return (
            <Button
              key={tournament._id}
              padding={3}
              mode={selected ? "default" : "ghost"}
              tone={selected ? "primary" : "default"}
              selected={selected}
              disabled={disabled}
              text={tournament.name}
              onClick={() => onChange(tournament._id)}
            />
          )
        })}
      </Flex>
    </Stack>
  )
}
