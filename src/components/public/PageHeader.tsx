/**
 * PageHeader — title and one-line intro at the top of list pages.
 */
export default function PageHeader({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-2 pt-8 md:px-8 md:pt-[52px]">
      <h1 className="text-3xl font-extrabold leading-tight text-primary md:text-5xl">{title}</h1>
      {intro && <p className="mt-2 max-w-2xl text-base text-muted md:text-lg">{intro}</p>}
    </div>
  )
}
