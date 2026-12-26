import { Box, Flex, Stack, Switch, Text, TextInput } from "@sanity/ui"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { type ObjectItemProps, PatchEvent, set } from "sanity"
import { useDocumentPane } from "sanity/_dangerously_use_private_internals_that_do_not_follow_semver/structure"

type PlayerResult = {
  _key: string
  player?: { _ref: string }
  isWinner?: boolean
  score?: number[]
}

// Helper to safely call onChange, suppressing flushSync warnings
function safeOnChange(
  onChange: (patch: PatchEvent) => void,
  patch: PatchEvent,
) {
  try {
    onChange(patch)
  } catch (error) {
    const message = error instanceof Error ? error.message : ""
    // Suppress flushSync warnings - they're harmless when functionality works
    if (message.includes("flushSync") || message.includes("lifecycle method")) {
      // Retry after a microtask if it's a flushSync error
      queueMicrotask(() => {
        try {
          onChange(patch)
        } catch {
          // Silently ignore if it still fails
        }
      })
    } else {
      // Re-throw other errors
      throw error
    }
  }
}

export function PlayerResultItem(props: ObjectItemProps<PlayerResult>) {
  const { value, path } = props

  // Item props don't have `onChange`, but we can get it from useDocumentPane()
  const { onChange } = useDocumentPane()

  // Queue updates to avoid calling onChange during render
  const pendingUpdateRef = useRef<{ patch: PatchEvent } | null>(null)
  const [updateTrigger, setUpdateTrigger] = useState(0)

  // Apply pending updates after render
  // biome-ignore lint/correctness/useExhaustiveDependencies: updateTrigger re-runs the effect to flush the queued patch
  useEffect(() => {
    if (pendingUpdateRef.current) {
      const { patch } = pendingUpdateRef.current
      pendingUpdateRef.current = null
      // Use setTimeout to ensure we're outside the render cycle
      const timeoutId = setTimeout(() => {
        safeOnChange(onChange, patch)
      }, 0)
      return () => clearTimeout(timeoutId)
    }
  }, [updateTrigger, onChange])

  // Ensure score array has 5 elements
  const scoreArray = useMemo(() => {
    const currentScore = value?.score || []
    // Pad with zeros if needed, or truncate if too long
    const padded = [...currentScore]
    while (padded.length < 5) {
      padded.push(0)
    }
    return padded.slice(0, 5)
  }, [value?.score])

  const handleScoreChange = useCallback(
    (index: number, newValue: string) => {
      const numValue = newValue === "" ? 0 : Number(newValue)
      if (Number.isNaN(numValue)) return

      const newScore = [...scoreArray]
      newScore[index] = numValue
      const scorePath = [...path, "score"]

      // Queue the update to be applied after render
      pendingUpdateRef.current = {
        patch: PatchEvent.from([set(newScore, scorePath)]),
      }
      setUpdateTrigger((prev) => prev + 1)
    },
    [scoreArray, path],
  )

  const handleWinnerToggle = useCallback(
    (event: { currentTarget: { checked: boolean } }) => {
      const nextValue = event.currentTarget.checked
      const winnerPath = [...path, "isWinner"]

      // Queue the update to be applied after render
      pendingUpdateRef.current = {
        patch: PatchEvent.from([set(nextValue, winnerPath)]),
      }
      setUpdateTrigger((prev) => prev + 1)
    },
    [path],
  )

  return (
    <Stack gap={3} padding={2} style={{ minWidth: 0, maxWidth: "100%" }}>
      {/* Default render for player reference and other fields */}
      <Box style={{ minWidth: 0 }}>{props.renderDefault(props)}</Box>

      {/* Inline score editing: five equal columns that shrink with the pane,
          so a narrow editor never forces the document pane to scroll sideways */}
      <Stack gap={2} style={{ minWidth: 0 }}>
        <Flex align="center" justify="space-between" gap={2}>
          <Text size={1} weight="semibold">
            Scores:
          </Text>
          <Text size={1} weight="semibold">
            = {scoreArray.reduce((sum, val) => sum + val, 0)}
          </Text>
        </Flex>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
            gap: "0.5rem",
            minWidth: 0,
          }}
        >
          {scoreArray.map((score, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed five rounds
            <div key={index} style={{ minWidth: 0 }}>
              <TextInput
                type="number"
                value={score.toString()}
                onChange={(e) =>
                  handleScoreChange(index, e.currentTarget.value)
                }
                style={{ textAlign: "center", minWidth: 0 }}
              />
            </div>
          ))}
        </div>
      </Stack>

      {/* Winner toggle */}
      <Flex gap={2} align="center">
        <Text size={1} weight="semibold" style={{ minWidth: "60px" }}>
          Winner:
        </Text>
        <Switch
          checked={value?.isWinner || false}
          onChange={handleWinnerToggle}
        />
      </Flex>
    </Stack>
  )
}
