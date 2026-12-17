"use client"

import GlassFolder from "@/components/ui/glass-folder-cards"

type Study = { slug: string; title: string; folder: string; image: string }

const FOLDERS = [
  { key: "adhesives", label: "Tile adhesives", image: "/images/facade.webp", tone: "light" as const },
  { key: "specialty", label: "Specialty care", image: "/images/marble.webp", tone: "light" as const },
  { key: "grouts", label: "Grouts", image: "/images/joints.webp", tone: "dark" as const },
]

export default function ResourceFolders({ studies }: { studies: Study[] }) {
  return (
    <section data-bg="light" className="wrap section !my-8 md:!my-10" aria-labelledby="resource-folders">
      <h2 id="resource-folders" className="!mb-8 text-center !text-[36px] md:!text-[clamp(26px,2.6vw,38px)] !leading-[1.1]">
        Everything you need, in one folder
      </h2>
      <p className="mx-auto !mb-6 max-w-xl text-center !text-sm !leading-relaxed">Real projects, real results. Open a folder to see how Kamdhenu adhesives and grouts perform on site.</p>
      <div className="mx-auto grid max-w-[880px] grid-cols-1 items-end justify-items-center gap-x-0 gap-y-2 pt-0 md:grid-cols-3">
        {FOLDERS.map((f, i) => {
          const items = studies.filter((s) => s.folder === f.key)
          return (
            <GlassFolder
              key={f.key}
              label={f.label}
              meta={`${items.length} case ${items.length === 1 ? "study" : "studies"}`}
              tone={f.tone}
              image={f.image.replace('/images/', '/images/home/')}
              action="none"
              width={270}
              appearDelay={i * 140}
              files={items.map((s) => ({
                name: s.title,
                meta: "Case study",
                image: s.image.replace('/images/', '/images/home/'),
                href: "/case-studies/" + s.slug,
              }))}
            />
          )
        })}
      </div>
    </section>
  )
}
