import {
  Box,
  Button,
  Card,
  Flex,
  Spinner,
  Stack,
  Switch,
  Text,
  TextInput,
} from "@sanity/ui"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  discardDraft,
  fetchTournaments,
  loadMatch,
  publishMatch,
  saveResults,
  setTournament,
  type TournamentOption,
} from "./matchStore"
import {
  type Entry,
  lowestTotalWinners,
  parseScoreInput,
  ROUND_COUNT,
  ROUND_LABELS,
  resumeRound,
  total,
} from "./scoring"
import { TournamentPicker } from "./TournamentPicker"
import { useStudioClient } from "./useStudioClient"

type SaveState = "saved" | "saving" | "error"

const SAVE_LABEL: Record<SaveState, string> = {
  saved: "Lagret ✓",
  saving: "Lagrer…",
  error: "Kunne ikke lagre – prøver igjen ved neste endring",
}

/** Step index of the summary screen, after the last round. */
const SUMMARY_STEP = ROUND_COUNT

export function MatchScreen({
  matchId,
  onExit,
}: {
  matchId: string
  onExit: () => void
}) {
  const client = useStudioClient()
  const [name, setName] = useState("")
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [step, setStep] = useState(0)
  const [tournaments, setTournaments] = useState<TournamentOption[]>([])
  const [tournamentId, setTournamentId] = useState<string | null>(null)
  const [saveState, setSaveState] = useState<SaveState>("saved")
  const [published, setPublished] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const dirty = useRef(false)

  useEffect(() => {
    let cancelled = false
    loadMatch(client, matchId)
      .then((match) => {
        if (cancelled) return
        if (!match) {
          setError("Fant ikke kampen. Den kan være publisert eller slettet.")
          return
        }
        setName(match.name)
        setEntries(match.entries)
        setTournamentId(match.tournamentId)
        setStep(resumeRound(match.entries))
      })
      .catch((err) => !cancelled && setError(String(err.message ?? err)))
    return () => {
      cancelled = true
    }
  }, [client, matchId])

  useEffect(() => {
    fetchTournaments(client)
      .then(setTournaments)
      .catch(() => setTournaments([]))
  }, [client])

  const changeTournament = useCallback(
    async (next: string | null) => {
      const previous = tournamentId
      setTournamentId(next)
      try {
        await setTournament(client, matchId, next)
      } catch (err) {
        setTournamentId(previous)
        setError(
          err instanceof Error ? err.message : "Kunne ikke endre turnering",
        )
      }
    },
    [client, matchId, tournamentId],
  )

  // Save the draft shortly after every change, so each round is live on the site.
  useEffect(() => {
    if (!entries || !dirty.current || published) return
    setSaveState("saving")
    const timeout = setTimeout(() => {
      saveResults(client, matchId, entries)
        .then(() => {
          dirty.current = false
          setSaveState("saved")
        })
        .catch(() => setSaveState("error"))
    }, 500)
    return () => clearTimeout(timeout)
  }, [client, entries, matchId, published])

  const update = useCallback((change: (current: Entry[]) => Entry[]) => {
    dirty.current = true
    setEntries((current) => (current ? change(current) : current))
  }, [])

  const setScore = useCallback(
    (playerId: string, round: number, text: string) => {
      update((current) =>
        current.map((entry) =>
          entry.playerId === playerId
            ? {
                ...entry,
                scores: entry.scores.map((score, index) =>
                  index === round ? parseScoreInput(text) : score,
                ),
              }
            : entry,
        ),
      )
    },
    [update],
  )

  const goTo = useCallback(
    (next: number) => {
      // Entering the summary pre-selects the lowest total(s) as winner.
      if (next === SUMMARY_STEP) {
        update((current) => {
          const winners = lowestTotalWinners(current)
          return current.map((entry) => ({
            ...entry,
            isWinner: winners.includes(entry.playerId),
          }))
        })
      }
      setStep(next)
    },
    [update],
  )

  const toggleWinner = useCallback(
    (playerId: string) => {
      update((current) =>
        current.map((entry) =>
          entry.playerId === playerId
            ? { ...entry, isWinner: !entry.isWinner }
            : entry,
        ),
      )
    },
    [update],
  )

  const publish = useCallback(async () => {
    if (!entries) return
    setBusy(true)
    setError(null)
    try {
      await publishMatch(client, matchId, entries)
      dirty.current = false
      setPublished(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke publisere")
    } finally {
      setBusy(false)
    }
  }, [client, entries, matchId])

  const discard = useCallback(async () => {
    if (!window.confirm("Slette denne kampen? Dette kan ikke angres.")) return
    setBusy(true)
    try {
      await discardDraft(client, matchId)
      onExit()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke slette")
      setBusy(false)
    }
  }, [client, matchId, onExit])

  if (published) {
    return (
      <Stack gap={4} padding={4}>
        <Card padding={4} tone="positive" radius={2}>
          <Text weight="semibold">Kampen er publisert ✓</Text>
        </Card>
        <Button
          tone="primary"
          fontSize={2}
          padding={5}
          text="Ny kamp"
          onClick={onExit}
        />
      </Stack>
    )
  }

  if (!entries) {
    return (
      <Stack gap={4} padding={5}>
        {error ? (
          <>
            <Text>{error}</Text>
            <Button text="Tilbake" onClick={onExit} />
          </>
        ) : (
          <Flex justify="center">
            <Spinner />
          </Flex>
        )}
      </Stack>
    )
  }

  const onSummary = step === SUMMARY_STEP
  const best = Math.min(...entries.map((entry) => total(entry.scores)))

  return (
    <Stack>
      {/* Running totals, always visible */}
      <Card
        padding={3}
        borderBottom
        style={{ position: "sticky", top: 0, zIndex: 1 }}
      >
        <Stack gap={3}>
          <Flex justify="space-between" align="center" gap={2}>
            <Text size={1} muted>
              {name}
            </Text>
            <Text size={1} muted>
              {SAVE_LABEL[saveState]}
            </Text>
          </Flex>
          <Flex gap={2}>
            {entries.map((entry) => {
              const sum = total(entry.scores)
              return (
                <Card
                  key={entry.playerId}
                  flex={1}
                  padding={2}
                  radius={2}
                  border
                  tone={sum === best ? "positive" : "default"}
                >
                  <Stack gap={2}>
                    <Text size={0} muted align="center" textOverflow="ellipsis">
                      {entry.name}
                    </Text>
                    <Text size={3} weight="bold" align="center">
                      {sum}
                    </Text>
                  </Stack>
                </Card>
              )
            })}
          </Flex>
          {/* Round stepper */}
          <Flex gap={1}>
            {Array.from({ length: ROUND_COUNT + 1 }, (_, index) => index).map(
              (index) => (
                <Button
                  key={
                    index === SUMMARY_STEP ? "summary" : `round-${index + 1}`
                  }
                  style={{ flex: 1 }}
                  padding={3}
                  fontSize={1}
                  mode={step === index ? "default" : "bleed"}
                  tone={step === index ? "primary" : "default"}
                  selected={step === index}
                  text={index === SUMMARY_STEP ? "✓" : String(index + 1)}
                  onClick={() => goTo(index)}
                />
              ),
            )}
          </Flex>
        </Stack>
      </Card>

      <Stack gap={4} padding={3}>
        {onSummary ? (
          <Stack gap={4}>
            <Text weight="semibold">Oppsummering</Text>
            <Text size={1} muted>
              Laveste sum vinner. Vinneren er valgt for deg. Slå av og på hvis
              det ble uavgjort eller noe er feil.
            </Text>
            {entries.map((entry) => (
              <Card key={entry.playerId} padding={3} radius={2} border>
                <Flex align="center" justify="space-between" gap={3}>
                  <Stack gap={2}>
                    <Text weight="semibold">
                      {entry.isWinner ? "⭐ " : ""}
                      {entry.name}
                    </Text>
                    <Text size={1} muted>
                      {entry.scores.join(" + ")} = {total(entry.scores)}
                    </Text>
                  </Stack>
                  <Flex align="center" gap={2}>
                    <Text size={1}>Vinner</Text>
                    <Switch
                      checked={entry.isWinner}
                      onChange={() => toggleWinner(entry.playerId)}
                    />
                  </Flex>
                </Flex>
              </Card>
            ))}
            <TournamentPicker
              tournaments={tournaments}
              value={tournamentId}
              onChange={changeTournament}
              disabled={busy}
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
              text="Ferdig og publiser"
              disabled={busy || saveState === "saving"}
              onClick={publish}
            />
            <Button
              tone="critical"
              mode="ghost"
              padding={3}
              text="Slett kampen"
              disabled={busy}
              onClick={discard}
            />
          </Stack>
        ) : (
          <Stack gap={4}>
            <Stack gap={2}>
              <Text size={1} muted>
                Runde {step + 1} av {ROUND_COUNT}
              </Text>
              <Text size={3} weight="bold">
                {ROUND_LABELS[step]}
              </Text>
            </Stack>
            {entries.map((entry) => (
              <Flex key={entry.playerId} align="center" gap={3}>
                <Box flex={1}>
                  <Text size={2} weight="semibold" textOverflow="ellipsis">
                    {entry.name}
                  </Text>
                </Box>
                <Box style={{ width: "40%" }}>
                  <TextInput
                    inputMode="numeric"
                    pattern="[0-9]*"
                    fontSize={4}
                    padding={4}
                    value={String(entry.scores[step])}
                    style={{ textAlign: "center" }}
                    onFocus={(event) => event.currentTarget.select()}
                    onChange={(event) =>
                      setScore(entry.playerId, step, event.currentTarget.value)
                    }
                  />
                </Box>
              </Flex>
            ))}
          </Stack>
        )}

        {/* Previous / next */}
        {!onSummary && (
          <Flex gap={3}>
            <Button
              style={{ flex: 1 }}
              mode="ghost"
              fontSize={2}
              padding={4}
              text="Forrige"
              disabled={step === 0}
              onClick={() => goTo(step - 1)}
            />
            <Button
              style={{ flex: 2 }}
              tone="primary"
              fontSize={2}
              padding={4}
              text={
                step === ROUND_COUNT - 1 ? "Til oppsummering" : "Neste runde"
              }
              onClick={() => goTo(step + 1)}
            />
          </Flex>
        )}
        {onSummary && (
          <Button
            mode="ghost"
            padding={3}
            text="Tilbake til runde 5"
            onClick={() => goTo(ROUND_COUNT - 1)}
          />
        )}
      </Stack>
    </Stack>
  )
}
