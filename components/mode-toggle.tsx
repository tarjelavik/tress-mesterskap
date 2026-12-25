"use client"
import { cva } from "class-variance-authority"
import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { type ComponentProps, useEffect, useState } from "react"
import { cn } from "@/components/lib/utils"

const itemVariants = cva("size-6.5 rounded-full p-1.5 text-muted-foreground", {
  variants: {
    active: {
      true: "bg-foreground/20 dark:bg-foreground/30 text-foreground",
      false: "text-muted-foreground",
    },
  },
})

const full = [
  ["light", Sun] as const,
  ["system", Monitor] as const,
  ["dark", Moon] as const,
]

export function ModeToggle({
  className,
  mode = "light-dark",
  ...props
}: ComponentProps<"div"> & {
  mode?: "light-dark" | "light-dark-system" | "icon"
}) {
  const { setTheme, theme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const container = cn(
    "inline-flex items-center rounded-full border p-1",
    className,
  )

  // One small button for narrow places (the collapsed sidebar): it shows the
  // current theme and switches to the other one. CSS picks the icon, so it
  // is right from the first paint.
  if (mode === "icon") {
    return (
      <button
        type="button"
        aria-label="Bytt tema"
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground",
          className,
        )}
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        data-theme-toggle=""
      >
        <Sun className="size-4 dark:hidden" />
        <Moon className="hidden size-4 dark:block" />
      </button>
    )
  }

  if (mode === "light-dark") {
    const value = mounted ? resolvedTheme : null

    return (
      <button
        type="button"
        className={container}
        aria-label={`Toggle Theme`}
        onClick={() => setTheme(value === "light" ? "dark" : "light")}
        data-theme-toggle=""
      >
        {full.map(([key, Icon]) => {
          if (key === "system") return null

          return (
            <Icon
              key={key}
              className={cn(itemVariants({ active: value === key }))}
            />
          )
        })}
      </button>
    )
  }

  const value = mounted ? theme : null

  return (
    <div className={container} data-theme-toggle="" {...props}>
      {full.map(([key, Icon]) => (
        <button
          type="button"
          key={key}
          aria-label={key}
          className={cn(itemVariants({ active: value === key }))}
          onClick={() => setTheme(key)}
        >
          <Icon className="size-full" />
        </button>
      ))}
    </div>
  )
}
