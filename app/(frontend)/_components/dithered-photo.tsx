"use client"

import { ImageDithering } from "@paper-design/shaders-react"

/**
 * The hero photo as a two-colour, ordered-dither image, drawn with WebGL. The plain
 * photo underneath shows until the shader is ready (and if WebGL is unavailable).
 */
export default function DitheredPhoto({ src }: { src: string }) {
  return (
    <ImageDithering
      image={src}
      width="100%"
      height="100%"
      fit="cover"
      type="8x8"
      size={2}
      colorSteps={2}
      colorBack="#0a2e22"
      colorFront="#f3e8cc"
      colorHighlight="#f3e8cc"
      originalColors={false}
      inverted={false}
      style={{ position: "absolute", inset: 0 }}
    />
  )
}
