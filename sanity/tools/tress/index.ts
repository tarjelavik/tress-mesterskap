import ControlsIcon from "@sanity/icons/Controls"
import { definePlugin } from "sanity"
import { route } from "sanity/router"
import { TressTool } from "./TressTool"

/**
 * Adds a "Tress" tool for registering a match on a phone, and removes the plain
 * "new match" option so new matches start in the tool.
 */
export const tressTool = definePlugin({
  name: "tress-score-entry",
  tools: [
    {
      name: "tress",
      title: "Tress",
      icon: ControlsIcon,
      component: TressTool,
      router: route.create("/:matchId"),
    },
  ],
  document: {
    newDocumentOptions: (prev, { creationContext }) =>
      creationContext.type === "global"
        ? prev.filter((option) => option.templateId !== "match")
        : prev,
  },
})
