const HTMLpreview = ({ value }) => (
  // biome-ignore lint/security/noDangerouslySetInnerHtml: Studio preview of editor-authored embed HTML
  <div dangerouslySetInnerHTML={{ __html: value.html }} />
)

export default {
  name: "embedHTML",
  title: "Embed HTML",
  type: "object",
  components: {
    preview: HTMLpreview,
  },
  fields: [
    {
      name: "html",
      title: "HTML",
      type: "text",
      description:
        "You usually want to avoid storing freeform HTML, but for embed codes it can be useful.",
      options: {
        language: "html",
      },
    },
  ],
}
