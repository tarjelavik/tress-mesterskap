import AddIcon from "@sanity/icons/Add"
import ChevronRightIcon from "@sanity/icons/ChevronRight"
import PlayIcon from "@sanity/icons/Play"
import {
  Button,
  Card,
  Flex,
  Grid,
  Heading,
  Spinner,
  Stack,
  Text,
  TextInput,
} from "@sanity/ui"
import { useCallback, useEffect, useState } from "react"
import {
  createDraftMatch,
  createPlayer,
  type DraftSummary,
  fetchDrafts,
  fetchPlayers,
  fetchTournaments,
  type PlayerOption,
  type TournamentOption,
} from "./matchStore"
import { TournamentPicker } from "./TournamentPicker"
import { PlayerAvatar, SectionLabel } from "./ui"
import { useStudioClient } from "./useStudioClient"

export function StartScreen({ onOpen }: { onOpen: (matchId: string) => void }) {
  const client = useStudioClient()
  const [players, setPlayers] = useState<PlayerOption[] | null>(null)
  const [drafts, setDrafts] = useState<DraftSummary[]>([])
  const [tournaments, setTournaments] = useState<TournamentOption[]>([])
  const [tournamentId, setTournamentId] = useState<string | null>(null)
  /** Selected player ids, in the order they were tapped (= playing order). */
  const [selected, setSelected] = useState<string[]>([])
  const [newName, setNewName] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetchPlayers(client),
      fetchDrafts(client),
      fetchTournaments(client),
    ])
      .then(([loadedPlayers, loadedDrafts, loadedTournaments]) => {
        if (cancelled) return
        setPlayers(loadedPlayers)
        setDrafts(loadedDrafts)
        setTournaments(loadedTournaments)
        // Pre-select the tournament that is running today, if there is one.
        setTournamentId(
          loadedTournaments.find((tournament) => tournament.isActive)?._id ??
            null,
        )
      })
      .catch((err) => !cancelled && setError(String(err.message ?? err)))
    return () => {
      cancelled = true
    }
  }, [client])

  const toggle = useCallback((id: string) => {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((existing) => existing !== id)
        : [...current, id],
    )
  }, [])

  const addPlayer = useCallback(async () => {
    const name = newName.trim()
    if (!name) return
    setBusy(true)
    setError(null)
    try {
      const player = await createPlayer(client, name)
      setPlayers((current) => [player, ...(current ?? [])])
      setSelected((current) => [...current, player._id])
      setNewName("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke lage spiller")
    } finally {
      setBusy(false)
    }
  }, [client, newName])

  const start = useCallback(async () => {
    if (!players) return
    setBusy(true)
    setError(null)
    try {
      const chosen = selected
        .map((id) => players.find((player) => player._id === id))
        .filter((player): player is PlayerOption => Boolean(player))
      onOpen(await createDraftMatch(client, chosen, tournamentId))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke starte kampen")
      setBusy(false)
    }
  }, [client, onOpen, players, selected, tournamentId])

  if (!players) {
    return (
      <Flex justify="center" padding={6}>
        {error ? <Text>{error}</Text> : <Spinner muted />}
      </Flex>
    )
  }

  return (
    <Stack gap={5} padding={4}>
      <Stack gap={3}>
        <Heading size={2}>Ny kamp</Heading>
        <Text size={1} muted>
          Velg spillerne i den rekkefølgen dere spiller.
        </Text>
      </Stack>

      {drafts.length > 0 && (
        <Stack gap={3}>
          <SectionLabel>Pågående</SectionLabel>
          {drafts.map((draft) => (
            <Card
              key={draft.id}
              as="button"
              type="button"
              padding={3}
              radius={2}
              border
              tone="caution"
              onClick={() => onOpen(draft.id)}
              style={{ textAlign: "left", cursor: "pointer" }}
            >
              <Flex align="center" justify="space-between" gap={3}>
                <Stack gap={2}>
                  <Text size={1} weight="semibold">
                    Fortsett kampen
                  </Text>
                  <Text size={0} muted>
                    {draft.name}
                  </Text>
                </Stack>
                <Text muted>
                  <ChevronRightIcon />
                </Text>
              </Flex>
            </Card>
          ))}
        </Stack>
      )}

      <Stack gap={3}>
        <SectionLabel>Spillere</SectionLabel>
        <Grid gridTemplateColumns={[1, 2]} gap={2}>
          {players.map((player) => {
            const position = selected.indexOf(player._id)
            const isSelected = position >= 0
            return (
              <Card
                key={player._id}
                as="button"
                type="button"
                padding={3}
                radius={2}
                border
                tone={isSelected ? "primary" : "default"}
                onClick={() => toggle(player._id)}
                style={{ textAlign: "left", cursor: "pointer" }}
              >
                <Flex align="center" gap={3}>
                  <PlayerAvatar name={player.name} imageUrl={player.imageUrl} />
                  <Text size={2} weight={isSelected ? "semibold" : "regular"}>
                    {player.name}
                  </Text>
                  <Flex flex={1} justify="flex-end">
                    {isSelected && (
                      <Text size={2} weight="bold">
                        {position + 1}
                      </Text>
                    )}
                  </Flex>
                </Flex>
              </Card>
            )
          })}
        </Grid>
        <Flex gap={2}>
          <div style={{ flex: 1 }}>
            <TextInput
              fontSize={2}
              padding={3}
              placeholder="Ny spiller…"
              value={newName}
              onChange={(event) => setNewName(event.currentTarget.value)}
              onKeyDown={(event) => event.key === "Enter" && addPlayer()}
            />
          </div>
          <Button
            icon={AddIcon}
            mode="ghost"
            padding={3}
            aria-label="Legg til spiller"
            disabled={busy || !newName.trim()}
            onClick={addPlayer}
          />
        </Flex>
      </Stack>

      <TournamentPicker
        tournaments={tournaments}
        value={tournamentId}
        onChange={setTournamentId}
      />

      {error && (
        <Card padding={3} tone="critical" radius={2} border>
          <Text size={1}>{error}</Text>
        </Card>
      )}

      <Button
        tone="primary"
        icon={PlayIcon}
        fontSize={2}
        padding={4}
        text={
          selected.length < 2
            ? "Velg minst to spillere"
            : `Start kamp med ${selected.length} spillere`
        }
        disabled={busy || selected.length < 2}
        onClick={start}
      />
    </Stack>
  )
}
