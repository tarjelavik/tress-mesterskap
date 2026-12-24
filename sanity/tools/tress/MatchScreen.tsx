import ArrowLeftIcon from "@sanity/icons/ArrowLeft"
import ArrowRightIcon from "@sanity/icons/ArrowRight"
import CheckmarkIcon from "@sanity/icons/Checkmark"
import PublishIcon from "@sanity/icons/Publish"
import TrashIcon from "@sanity/icons/Trash"
import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Heading,
  Spinner,
  Stack,
  Switch,
  Tab,
  TabList,
  TabPanel,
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
import { PlayerAvatar, SectionLabel } from "./ui"
import { useStudioClient } from "./useStudioClient"

type SaveState = "saved" | "saving" | "error"

const SAVE_BADGE: Record<
  SaveState,
  { label: string; tone: "positive" | "caution" | "critical" }
> = {
  saved: { label: "Lagret", tone: "positive" },
  saving: { label: "Lagrer…", tone: "caution" },
  error: { label: "Ikke lagret", tone: "critical" },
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
        <Card padding={4} tone="positive" radius={2} border>
          <Flex align="center" gap={3}>
            <Text size={3}>
              <CheckmarkIcon />
            </Text>
            <Stack gap={2}>
              <Text weight="semibold">Kampen er publisert</Text>
              <Text size={1} muted>
                Resultatene er nå synlige på nettsiden.
              </Text>
            </Stack>
          </Flex>
        </Card>
        <Button
          tone="primary"
          fontSize={2}
          padding={4}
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
            <Button mode="ghost" text="Tilbake" onClick={onExit} />
          </>
        ) : (
          <Flex justify="center">
            <Spinner muted />
          </Flex>
        )}
      </Stack>
    )
  }

  const onSummary = step === SUMMARY_STEP
  const sums = entries.map((entry) => total(entry.scores))
  const best = Math.min(...sums)
  // Only highlight a leader once somebody has actually scored.
  const hasLeader = sums.some((sum) => sum !== sums[0])
  const badge = SAVE_BADGE[saveState]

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
            <Text size={1} weight="semibold" textOverflow="ellipsis">
              {name}
            </Text>
            <Badge tone={badge.tone} fontSize={0}>
              {badge.label}
            </Badge>
          </Flex>

          <Flex gap={2}>
            {entries.map((entry, index) => (
              <Card
                key={entry.playerId}
                flex={1}
                padding={2}
                radius={2}
                border
                tone={
                  hasLeader && sums[index] === best ? "positive" : "default"
                }
              >
                <Flex align="center" gap={2}>
                  <PlayerAvatar
                    name={entry.name}
                    imageUrl={entry.imageUrl}
                    size={0}
                  />
                  <Stack gap={1}>
                    <Text size={0} muted textOverflow="ellipsis">
                      {entry.name.split(" ")[0]}
                    </Text>
                    <Text size={2} weight="bold">
                      {sums[index]}
                    </Text>
                  </Stack>
                </Flex>
              </Card>
            ))}
          </Flex>

          <TabList gap={1}>
            {[
              ...ROUND_LABELS.map((roundLabel, index) => (
                <Tab
                  key={roundLabel}
                  id={`tress-tab-${index}`}
                  aria-controls="tress-panel"
                  label={String(index + 1)}
                  selected={step === index}
                  onClick={() => goTo(index)}
                />
              )),
              <Tab
                key="summary"
                id="tress-tab-summary"
                aria-controls="tress-panel"
                icon={CheckmarkIcon}
                label="Ferdig"
                selected={onSummary}
                onClick={() => goTo(SUMMARY_STEP)}
              />,
            ]}
          </TabList>
        </Stack>
      </Card>

      <TabPanel
        id="tress-panel"
        aria-labelledby={onSummary ? "tress-tab-summary" : `tress-tab-${step}`}
      >
        <Stack gap={5} padding={4}>
          {onSummary ? (
            <Stack gap={4}>
              <Stack gap={3}>
                <Heading size={1}>Oppsummering</Heading>
                <Text size={1} muted>
                  Laveste sum vinner, og vinneren er valgt for deg. Endre hvis
                  det ble uavgjort eller noe er feil.
                </Text>
              </Stack>

              <Stack gap={2}>
                {entries.map((entry) => (
                  <Card
                    key={entry.playerId}
                    padding={3}
                    radius={2}
                    border
                    tone={entry.isWinner ? "positive" : "default"}
                  >
                    <Flex align="center" gap={3}>
                      <PlayerAvatar
                        name={entry.name}
                        imageUrl={entry.imageUrl}
                      />
                      <Stack flex={1} gap={2}>
                        <Text weight="semibold">{entry.name}</Text>
                        <Text size={1} muted>
                          {entry.scores.join(" + ")} ={" "}
                          <strong>{total(entry.scores)}</strong>
                        </Text>
                      </Stack>
                      <Stack gap={2}>
                        <Switch
                          checked={entry.isWinner}
                          aria-label={`${entry.name} vinner`}
                          onChange={() => toggleWinner(entry.playerId)}
                        />
                        <Text size={0} muted align="center">
                          Vinner
                        </Text>
                      </Stack>
                    </Flex>
                  </Card>
                ))}
              </Stack>

              <TournamentPicker
                tournaments={tournaments}
                value={tournamentId}
                onChange={changeTournament}
                disabled={busy}
              />

              {error && (
                <Card padding={3} tone="critical" radius={2} border>
                  <Text size={1}>{error}</Text>
                </Card>
              )}

              <Stack gap={2}>
                <Button
                  tone="positive"
                  icon={PublishIcon}
                  fontSize={2}
                  padding={4}
                  text="Ferdig – publiser kampen"
                  disabled={busy || saveState === "saving"}
                  onClick={publish}
                />
                <Flex gap={2}>
                  <Button
                    style={{ flex: 1 }}
                    mode="bleed"
                    icon={ArrowLeftIcon}
                    padding={3}
                    text="Tilbake til runde 5"
                    onClick={() => goTo(ROUND_COUNT - 1)}
                  />
                  <Button
                    mode="bleed"
                    tone="critical"
                    icon={TrashIcon}
                    padding={3}
                    text="Slett"
                    disabled={busy}
                    onClick={discard}
                  />
                </Flex>
              </Stack>
            </Stack>
          ) : (
            <Stack gap={5}>
              <Stack gap={3}>
                <SectionLabel>
                  Runde {step + 1} av {ROUND_COUNT}
                </SectionLabel>
                <Heading size={2}>{ROUND_LABELS[step]}</Heading>
              </Stack>

              <Stack gap={2}>
                {entries.map((entry) => (
                  <Card key={entry.playerId} padding={3} radius={2} border>
                    <Flex align="center" gap={3}>
                      <PlayerAvatar
                        name={entry.name}
                        imageUrl={entry.imageUrl}
                      />
                      <Box flex={1}>
                        <Text
                          size={2}
                          weight="semibold"
                          textOverflow="ellipsis"
                        >
                          {entry.name}
                        </Text>
                      </Box>
                      <Box style={{ width: 96 }}>
                        <TextInput
                          inputMode="numeric"
                          pattern="[0-9]*"
                          fontSize={3}
                          padding={3}
                          value={String(entry.scores[step])}
                          style={{ textAlign: "center" }}
                          onFocus={(event) => event.currentTarget.select()}
                          onChange={(event) =>
                            setScore(
                              entry.playerId,
                              step,
                              event.currentTarget.value,
                            )
                          }
                        />
                      </Box>
                    </Flex>
                  </Card>
                ))}
              </Stack>

              <Flex gap={2}>
                <Button
                  mode="bleed"
                  icon={ArrowLeftIcon}
                  padding={4}
                  text="Forrige"
                  disabled={step === 0}
                  onClick={() => goTo(step - 1)}
                />
                <Button
                  style={{ flex: 1 }}
                  tone="primary"
                  iconRight={ArrowRightIcon}
                  fontSize={2}
                  padding={4}
                  text={
                    step === ROUND_COUNT - 1
                      ? "Til oppsummering"
                      : "Neste runde"
                  }
                  onClick={() => goTo(step + 1)}
                />
              </Flex>
            </Stack>
          )}
        </Stack>
      </TabPanel>
    </Stack>
  )
}
