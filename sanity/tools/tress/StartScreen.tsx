import AddIcon from "@sanity/icons/Add"
import { Button, Card, Flex, Spinner, Stack, Text, TextInput } from "@sanity/ui"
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
        {error ? <Text>{error}</Text> : <Spinner />}
      </Flex>
    )
  }

  return (
    <Stack gap={5} padding={3}>
      {drafts.length > 0 && (
        <Stack gap={3}>
          <Text weight="semibold">Pågående kamper</Text>
          {drafts.map((draft) => (
            <Button
              key={draft.id}
              mode="ghost"
              tone="primary"
              padding={4}
              text={`Fortsett: ${draft.name}`}
              onClick={() => onOpen(draft.id)}
            />
          ))}
        </Stack>
      )}

      <Stack gap={3}>
        <Text weight="semibold">Hvem spiller?</Text>
        <Text size={1} muted>
          Trykk på spillerne i den rekkefølgen dere spiller. De som har spilt
          nylig står først.
        </Text>
        <Flex gap={2} wrap="wrap">
          {players.map((player) => {
            const position = selected.indexOf(player._id)
            return (
              <Button
                key={player._id}
                padding={4}
                fontSize={2}
                mode={position >= 0 ? "default" : "ghost"}
                tone={position >= 0 ? "primary" : "default"}
                selected={position >= 0}
                text={
                  position >= 0
                    ? `${position + 1}. ${player.name}`
                    : player.name
                }
                onClick={() => toggle(player._id)}
              />
            )
          })}
        </Flex>
      </Stack>

      <Card padding={3} radius={2} border>
        <Stack gap={3}>
          <Text size={1} weight="semibold">
            Ny spiller
          </Text>
          <Flex gap={2}>
            <div style={{ flex: 1 }}>
              <TextInput
                fontSize={2}
                padding={4}
                placeholder="Navn"
                value={newName}
                onChange={(event) => setNewName(event.currentTarget.value)}
                onKeyDown={(event) => event.key === "Enter" && addPlayer()}
              />
            </div>
            <Button
              icon={AddIcon}
              padding={4}
              text="Legg til"
              disabled={busy || !newName.trim()}
              onClick={addPlayer}
            />
          </Flex>
        </Stack>
      </Card>

      <TournamentPicker
        tournaments={tournaments}
        value={tournamentId}
        onChange={setTournamentId}
      />

      {error && (
        <Card padding={3} tone="critical" radius={2}>
          <Text size={1}>{error}</Text>
        </Card>
      )}

      <Button
        tone="positive"
        fontSize={3}
        padding={5}
        text={`Start kamp (${selected.length} spillere)`}
        disabled={busy || selected.length < 2}
        onClick={start}
      />
    </Stack>
  )
}
