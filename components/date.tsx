const formatter = new Intl.DateTimeFormat("nb-NO", {
  dateStyle: "long",
  timeStyle: "short",
  // Matches are played in Norway; render in that zone on the server too,
  // which otherwise formats in UTC.
  timeZone: "Europe/Oslo",
})

export default function FormattedDate({ dateString }: { dateString: string }) {
  return (
    <time dateTime={dateString}>{formatter.format(new Date(dateString))}</time>
  )
}
