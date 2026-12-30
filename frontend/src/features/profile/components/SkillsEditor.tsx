import { useState } from 'react'
import { Plus, X, Code2 } from 'lucide-react'

interface SkillsEditorProps {
  skills: string[]
  onChange: (skills: string[]) => void
}

const suggestedSkills = [
  'Python',
  'Java',
  'JavaScript',
  'TypeScript',
  'React',
  'FastAPI',
  'Django',
  'SQL',
  'PostgreSQL',
  'Docker',
  'Git',
  'Machine Learning',
  'Data Structures',
  'REST APIs',
]

export default function SkillsEditor({
  skills,
  onChange,
}: SkillsEditorProps) {
  const [input, setInput] = useState('')

  function addSkill(value: string) {
    const updatedSkills = [...skills]

    value.split(',').forEach((item) => {
      const skill = item.trim()

      if (
        skill &&
        !updatedSkills.some(
          (existing) =>
            existing.toLowerCase() === skill.toLowerCase(),
        )
      ) {
        updatedSkills.push(skill)
      }
    })

    onChange(updatedSkills)
    setInput('')
  }

  function removeSkill(skill: string) {
    onChange(
      skills.filter((item) => item !== skill),
    )
  }

  return (
    <div className="space-y-5">

      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-indigo-500/10 p-3">
          <Code2 className="text-indigo-400" size={22} />
        </div>

        <div>
          <h2 className="font-semibold">
            Technical skills
          </h2>

          <p className="text-sm text-zinc-500">
            Showcase your technical capabilities
          </p>
        </div>
      </div>

      <div className="flex gap-2">

        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          aria-label="Add technical skill"
          placeholder="Enter a skill..."
          maxLength={200}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              addSkill(input)
            }
          }}
          className="min-w-0 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-indigo-500"
        />

        <button
          type="button"
          onClick={() => addSkill(input)}
          disabled={!input.trim()}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
        >
          <Plus size={17} />
          Add
        </button>

      </div>

      <div className="flex flex-wrap gap-2">

        {skills.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-2 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-2 text-sm text-indigo-300"
          >
            {skill}

            <button
              type="button"
              aria-label={`Remove ${skill}`}
              onClick={() => removeSkill(skill)}
              className="hover:text-white"
            >
              <X size={14} />
            </button>
          </span>
        ))}

        {!skills.length && (
          <p className="text-sm text-zinc-500">
            No skills added yet.
          </p>
        )}

      </div>

      <div className="border-t border-zinc-800 pt-4">

        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-500">
          Suggested skills
        </p>

        <div className="flex flex-wrap gap-2">

          {suggestedSkills
            .filter(
              (skill) =>
                !skills.some(
                  (item) =>
                    item.toLowerCase() === skill.toLowerCase(),
                ),
            )
            .map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => addSkill(skill)}
                className="flex items-center gap-1 rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-400 transition hover:border-indigo-500 hover:text-indigo-300"
              >
                <Plus size={12} />
                {skill}
              </button>
            ))}

        </div>
      </div>

      <p className="text-xs text-zinc-500">
        {skills.length} skills added
      </p>

    </div>
  )
}