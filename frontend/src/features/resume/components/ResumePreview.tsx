import { createPortal } from 'react-dom'
import { Printer } from 'lucide-react'

import type { ResumeFormData } from '../types'

interface ResumePreviewProps {
  form: ResumeFormData
}

function ResumeDocument({
  form,
}: ResumePreviewProps) {
  const sections = [
    { title: 'Professional Summary', content: form.summary },
    { title: 'Technical Skills', content: form.skills },
    { title: 'Work Experience', content: form.experience },
    { title: 'Education', content: form.education },
    { title: 'Projects', content: form.projects },
    { title: 'Certifications', content: form.certifications },
  ]

  const contacts = [
    form.email,
    form.phone,
    form.location,
  ].filter(Boolean)

  return (
    <article className="bg-white p-7 font-sans text-sm leading-relaxed text-zinc-800">

      <div className="border-b-2 border-zinc-800 pb-4 text-center">

        <h1 className="break-words text-2xl font-bold uppercase tracking-wide text-zinc-950">
          {form.name || 'Your Name'}
        </h1>

        {form.title && (
          <p className="mt-1 text-sm text-zinc-600">
            {form.title}
          </p>
        )}

        {contacts.length > 0 && (
          <p className="mt-3 break-words text-xs text-zinc-600">
            {contacts.join(' | ')}
          </p>
        )}

      </div>

      {sections
        .filter((section) => section.content.trim())
        .map((section) => (
          <section
            key={section.title}
            className="mt-5"
          >

            <h2 className="mb-2 border-b border-zinc-400 pb-1 text-sm font-bold uppercase tracking-wide text-zinc-950">
              {section.title}
            </h2>

            <p className="whitespace-pre-wrap break-words text-xs leading-relaxed">
              {section.content}
            </p>

          </section>
        ))}

    </article>
  )
}

export default function ResumePreview({
  form,
}: ResumePreviewProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50">

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 p-5">

        <div>
          <h2 className="font-semibold">
            Resume preview
          </h2>

          <p className="text-xs text-zinc-500">
            Live preview of your current draft
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm hover:bg-indigo-500"
        >
          <Printer size={16} />
          Export PDF
        </button>

      </div>

      <div className="bg-zinc-800/50 p-4">

        <div className="min-h-[650px] overflow-hidden rounded bg-white shadow-xl">
          <ResumeDocument form={form} />
        </div>

      </div>

      {createPortal(
        <div id="careerforge-resume-print">

          <style>{`
            #careerforge-resume-print {
              display: none;
            }

            @media print {
              @page {
                size: A4;
                margin: 12mm;
              }

              #root {
                display: none !important;
              }

              #careerforge-resume-print {
                display: block !important;
              }

              html, body {
                background: white !important;
                color: black !important;
                height: auto !important;
                overflow: visible !important;
              }
            }
          `}</style>

          <ResumeDocument form={form} />

        </div>,
        document.body,
      )}

    </section>
  )
}