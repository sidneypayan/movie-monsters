/**
 * Title text in the site name's two tones (MOVIE white, MONSTERS red): the last
 * word is red, the rest keeps the heading's colour. A single word stays as is.
 */
export default function TwoToneTitle({ text }: { text: string }) {
  const cut = text.trim().lastIndexOf(' ')
  if (cut < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, cut + 1)}
      <span className="text-accent-red drop-shadow-[0_0_12px_rgba(220,38,38,0.45)]">{text.slice(cut + 1)}</span>
    </>
  )
}
