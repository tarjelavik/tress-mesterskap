import type { Metadata } from "next"
import type { ReactNode } from "react"
import { PageHeader, PageShell } from "@/components/page"
import { PROVISIONAL_GAMES, RATING_PRIOR_GAMES } from "@/lib/rating"

export const metadata: Metadata = {
  title: "Regler",
  description:
    "Spillereglene i VM i tress og hvordan poeng og rating regnes ut.",
}

const ROUNDS = [
  { name: "To tress", text: "Legg ned to tress." },
  { name: "En av hver", text: "Legg ned ett tress og én serie." },
  { name: "Tre tress", text: "Legg ned tre tress." },
  { name: "To serier", text: "Legg ned to serier." },
  {
    name: "Sisten",
    text: "To tress og én serie, med minst 11 kort. Det er ikke noe siste kort å kaste etter at tress og serier er lagt ned.",
  },
]

const CARD_VALUES = [
  { cards: "2–9", points: "Kortets verdi" },
  { cards: "Knekt, dame, konge", points: "10" },
  { cards: "Ess", points: "15" },
  { cards: "Joker", points: "20" },
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  )
}

const Term = ({ children }: { children: ReactNode }) => (
  <strong className="font-medium text-foreground">{children}</strong>
)

export default function RulesPage() {
  return (
    <PageShell>
      <PageHeader
        title="Regler"
        description="Slik spilles tress, og slik regnes poeng og rating ut."
      />

      <div className="grid max-w-5xl gap-10 lg:grid-cols-2">
        <div className="space-y-10">
          <Section title="Spillet">
            <p>
              Tress er et kortspill for flere spillere, og alle får 10 kort hver
              runde. Målet er å legge ned kombinasjonene runden krever før de
              andre, og å sitte igjen med så få poeng som mulig. Lavest sum
              etter siste runde vinner.
            </p>
            <p>
              Et <Term>tress</Term> er tre eller flere kort med samme verdi. En{" "}
              <Term>serie</Term> er kort i rekkefølge i samme farge.
            </p>
          </Section>

          <Section title="Rundene">
            <ol className="divide-y rounded-xl border bg-card text-foreground">
              {ROUNDS.map(({ name, text }, index) => (
                <li key={name} className="flex gap-4 px-4 py-3">
                  <span className="w-5 shrink-0 text-muted-foreground tabular-nums">
                    {index + 1}
                  </span>
                  <span>
                    <span className="block font-medium">{name}</span>
                    <span className="block text-sm text-muted-foreground">
                      {text}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </Section>

          <Section title="Å trekke og banke">
            <p>
              Alle kan <Term>banke i bordet</Term> og trekke utenfor tur.
            </p>
            <p>
              Man kan trekke så mange kort man vil, og får i tillegg ett kort
              ekstra fra trekkbunken.
            </p>
          </Section>
        </div>

        <div className="space-y-10">
          <Section title="Poeng i en runde">
            <p>
              En runde er over når en spiller ikke har flere kort. Da teller man
              kortene som er igjen på hånden. Færrest poeng er best. Har man
              ingen kort igjen, får man null.
            </p>
            <table className="w-full max-w-sm text-left text-foreground">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b">
                  <th className="py-2 font-medium">Kort</th>
                  <th className="py-2 text-right font-medium">Poeng</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {CARD_VALUES.map(({ cards, points }) => (
                  <tr key={cards}>
                    <td className="py-2">{cards}</td>
                    <td className="py-2 text-right tabular-nums">{points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Vi spiller med jokere. Poengene fra de fem rundene legges sammen
              til en sluttsum for spillet.
            </p>
          </Section>

          <Section title="Rating">
            <p>
              Resultatlisten sorteres etter en rating fra 0 til 100, ikke etter
              antall seire. Det gjør at et spill med tre deltakere og et med
              åtte kan sammenlignes rettferdig.
            </p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                I hvert spill får hver spiller en <Term>plasseringspoeng</Term>{" "}
                mellom 0 og 1. Vinneren får 1, sistemann 0, og midt i feltet får
                man 0,5. Delt plass gir snittet av plassene man deler.
              </li>
              <li>
                Ratingen er snittet av plasseringspoengene, gjort om til en
                skala fra 0 til 100.
              </li>
              <li>
                Snittet trekkes mot 50 med {RATING_PRIOR_GAMES}{" "}
                «gjennomsnittsspill», så én heldig seier ikke setter deg øverst
                foran spillere med lang og sterk historikk.
              </li>
            </ol>
            <p>
              Spillere med færre enn {PROVISIONAL_GAMES} spill regnes som
              foreløpige og står nederst i listen.
            </p>
          </Section>

          <Section title="Lik rating">
            <p>
              Er ratingen lik slik den vises (én desimal), avgjør i tur og
              orden:
            </p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>flest seire</li>
              <li>lavest snittsum per spill</li>
              <li>flest spilte spill</li>
              <li>navn, alfabetisk</li>
            </ol>
          </Section>

          <Section title="Forventet antall seirer">
            <p>
              På spillersiden vises antall seirer opp mot «forventet». Forventet
              er hva man ville fått på flaks alene: i et spill med fire
              deltakere er sjansen 1/4, og dette legges sammen over alle
              spillene. Flere seirer enn forventet betyr at man slår feltet.
            </p>
          </Section>
        </div>
      </div>

      <Section title="Lignende spill">
        <p>
          Liker du tress, kan du også like disse:{" "}
          <a
            className="underline underline-offset-2 hover:text-foreground"
            href="https://no.wikipedia.org/wiki/Liverpool_(kortspill)"
          >
            Liverpool
          </a>
          .
        </p>
      </Section>
    </PageShell>
  )
}
