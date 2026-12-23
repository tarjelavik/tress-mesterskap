import type { SchemaTypeDefinition } from "sanity"
import cup from "./documents/cup"
import match from "./documents/match"
import page from "./documents/page"
import player from "./documents/player"
import route from "./documents/route"
import siteConfig from "./documents/siteConfig"
import tournament from "./documents/tournament"
import embedHTML from "./objects/embedHTML"
import figure from "./objects/figure"
import internalLink from "./objects/internalLink"
import link from "./objects/link"
import playerResult from "./objects/playerResult"
import portableText from "./objects/portableText"
import round from "./objects/round"
import simplePortableText from "./objects/simplePortableText"
import textSection from "./objects/textSection"

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    // Documents
    match,
    cup,
    tournament,
    page,
    player,
    siteConfig,
    // Objects
    embedHTML,
    figure,
    internalLink,
    link,
    playerResult,
    round,
    portableText,
    simplePortableText,
    textSection,
    route,
  ],
}
