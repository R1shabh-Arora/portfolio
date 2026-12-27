import React from "react";
import { CaseStudy, caseStudies, caseStudyPath } from "@/data/caseStudies";

/**
 * A project write-up. Rendered to static HTML at build time and shipped
 * without JavaScript, so keep it free of hooks and event handlers.
 */
export default function ProjectPage({ study }: { study: CaseStudy }) {
  const others = caseStudies.filter((s) => s.slug !== study.slug);
  const linkClass =
    "rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 hover:text-red-400 transition";

  return (
    <div className="min-h-screen bg-black text-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-zinc-900 focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <header className="border-b border-red-600/30">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4 font-mono text-sm"
        >
          <a href="/" className={`font-bold text-red-500 ${linkClass}`}>
            Rishabh Arora
          </a>
          <div className="flex gap-6 text-gray-300">
            <a href="/#projects" className={linkClass}>All projects</a>
            <a href="/#contact" className={linkClass}>Contact</a>
          </div>
        </nav>
      </header>

      <main id="main" className="mx-auto max-w-3xl px-6 py-12">
        <article>
          <h1 className="font-mono text-3xl font-bold leading-tight text-red-500 md:text-4xl">
            {study.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-gray-200">{study.summary}</p>
          <p className="mt-5 font-mono text-sm text-gray-400">
            {study.role} · {study.date}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tools and topics">
            {study.tags.map((tag) => (
              <li key={tag} className="rounded-full border border-red-500/50 px-3 py-1 font-mono text-xs text-red-400">
                {tag}
              </li>
            ))}
          </ul>
          <img
            src={study.image}
            alt={study.imageAlt}
            className="mt-8 max-h-96 w-full rounded-md border border-red-600/30 object-contain"
          />

          {study.sections.map((section) => (
            <section key={section.heading} className="mt-12">
              <h2 className="font-mono text-xl font-bold text-white md:text-2xl">{section.heading}</h2>
              {section.paragraphs?.map((p) => (
                <p key={p} className="mt-4 leading-relaxed text-gray-300">{p}</p>
              ))}
              {section.list && (
                <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-gray-300">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {section.table && (
                <table className="mt-5 w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-red-600/40 text-gray-400">
                      {section.table.head.map((h) => (
                        <th key={h} scope="col" className="py-2 pr-4 font-mono font-normal">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map(([first, ...rest]) => (
                      <tr key={first} className="border-b border-zinc-800 align-top text-gray-300">
                        <th scope="row" className="py-2 pr-4 font-medium text-gray-100">{first}</th>
                        {rest.map((cell) => (
                          <td key={cell} className="py-2 pr-4">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          ))}

          {study.links.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-3">
              {study.links.map((l) => (
                <li key={l.url}>
                  <a
                    href={l.url}
                    className={`inline-block border border-red-600/40 px-4 py-2 text-sm text-red-300 hover:bg-red-600/10 ${linkClass}`}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </article>

        <nav aria-label="More projects" className="mt-16 border-t border-red-600/30 pt-8">
          <h2 className="font-mono text-lg text-white">More projects</h2>
          <ul className="mt-4 space-y-3">
            {others.map((s) => (
              <li key={s.slug}>
                <a href={caseStudyPath(s.slug)} className={`text-red-400 underline underline-offset-4 ${linkClass}`}>
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </div>
  );
}
