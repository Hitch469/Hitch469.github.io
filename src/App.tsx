
import PdfTools from './tools/pdf/pdf'
import { useState } from 'react'
import { FaGithub as Github } from 'react-icons/fa'
import {
  Search,
  ArrowLeft,
  ArrowUpRight,
  NotebookPen,
  Braces,
  QrCode,
  Image,
  FileText,
  Palette,
} from 'lucide-react'

const tools = [
  {
    id: 'notes',
    name: 'Quick Notes',
    description: 'A little space for your thoughts.',
    category: 'Everyday',
    icon: NotebookPen,
    color: '#eee4d3',
    ready: true,
  },
  {
    id: 'json',
    name: 'JSON Editor',
    description: 'Format and validate JSON.',
    category: 'Developer',
    icon: Braces,
    color: '#dce5ef',
    ready: true,
  },
  {
    id: 'qr',
    name: 'QR Generator',
    description: 'Turn links into QR codes.',
    category: 'Everyday',
    icon: QrCode,
    color: '#e5e8dc',
    ready: false,
  },
  {
    id: 'image',
    name: 'Image Studio',
    description: 'Resize and convert images.',
    category: 'Everyday',
    icon: Image,
    color: '#dce9df',
    ready: false,
  },
  {
    id: 'pdf',
    name: 'PDF Tools',
    description: 'Merge, extract, rotate and organize PDFs.',
    category: 'Everyday',
    icon: FileText,
    color: '#efdfdc',
    ready: true,
  },
  {
    id: 'color',
    name: 'Color Studio',
    description: 'Explore beautiful colours.',
    category: 'Developer',
    icon: Palette,
    color: '#eadfec',
    ready: false,
  },
]

function App() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All tools')
  const [activeTool, setActiveTool] = useState('')
  const [noteStatus, setNoteStatus] = useState('')

  const [notes, setNotes] = useState(() => {
    try {
      return localStorage.getItem('hitch-notes') || ''
    } catch {
      return ''
    }
  })

  const [json, setJson] = useState('')
  const [message, setMessage] = useState('')
  const [hasError, setHasError] = useState(false)

  const filteredTools = tools.filter(tool => {
    const matchesCategory =
      category === 'All tools' || tool.category === category

    const matchesSearch = (
      tool.name + ' ' + tool.description
    ).toLowerCase().includes(search.toLowerCase())

    return matchesCategory && matchesSearch
  })

  function saveNotes(value: string) {
    setNotes(value)

    try {
      localStorage.setItem('hitch-notes', value)
      setNoteStatus('Saved on this device.')
    } catch {
      setNoteStatus('Unable to save. Keep this page open.')
    }
  }

  function formatJson(compact = false) {
    try {
      const parsed = JSON.parse(json)
      setJson(JSON.stringify(parsed, null, compact ? 0 : 2))
      setMessage('Valid JSON.')
      setHasError(false)
    } catch {
      setMessage('Invalid JSON. Please check your input.')
      setHasError(true)
    }
  }

  async function copyJson() {
    try {
      await navigator.clipboard.writeText(json)
      setMessage('Copied to clipboard.')
      setHasError(false)
    } catch {
      setMessage('Unable to copy.')
      setHasError(true)
    }
  }

  return (
    <main className="container">
      <header className="header">
        <button
          className="logo"
          onClick={() => setActiveTool('')}
        >
          hitch<span>.</span>
        </button>

        <nav>
          <button onClick={() => setActiveTool('')}>
            Tools
          </button>

          <button onClick={() => setActiveTool('about')}>
            About
          </button>

          <a
            href="https://github.com/Hitch469"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <Github size={20} />
          </a>
        </nav>
      </header>

      {!activeTool && (
        <>
          <section className="hero">
            <span className="eyebrow">
              WELCOME TO HITCH LAB
            </span>

            <h1>Useful little things.</h1>

            <p>
              A growing collection of free, simple tools
              for everyday life, learning and development.
            </p>

            <div className="search">
              <Search size={20} />

              <input
                placeholder="Find a tool..."
                aria-label="Find a tool"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </section>

          <div className="categories">
            {['All tools', 'Everyday', 'Developer'].map(item => (
              <button
                key={item}
                className={category === item ? 'selected' : ''}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <section className="tool-grid">
            {filteredTools.map(tool => (
              <button
                key={tool.id}
                className="tool-card"
                disabled={!tool.ready}
                onClick={() => setActiveTool(tool.id)}
              >
                <div
                  className="tool-icon"
                  style={{ background: tool.color }}
                >
                  <tool.icon size={25} strokeWidth={1.6} />
                </div>

                <h3>{tool.name}</h3>
                <p>{tool.description}</p>

                <span
                  className={
                    tool.ready ? 'available' : 'coming-soon'
                  }
                >
                  {tool.ready ? (
                    <>
                      Open tool <ArrowUpRight size={15} />
                    </>
                  ) : (
                    'Coming soon'
                  )}
                </span>
              </button>
            ))}
          </section>

          {filteredTools.length === 0 && (
            <p className="empty">
              No matching tools found.
            </p>
          )}

          <section className="bottom-note">
            <h2>Small tools, simple ideas.</h2>

            <p>
              Built out of curiosity and a love for useful
              software. No accounts, no unnecessary complexity.
            </p>
          </section>
        </>
      )}

      {activeTool && (
        <section className="tool-page">
          <button
            className="back-button"
            onClick={() => setActiveTool('')}
          >
            <ArrowLeft size={17} /> Back to tools
          </button>

          {/* QUICK NOTES */}

          {activeTool === 'notes' && (
            <>
              <h1>Quick Notes</h1>
              <p>Your notes are stored in this browser.</p>

              <textarea
                className="editor"
                placeholder="Start writing..."
                aria-label="Your notes"
                value={notes}
                onChange={e => saveNotes(e.target.value)}
              />

              <div className="editor-footer">
                <span>
                  {notes.trim()
                    ? notes.trim().split(/\s+/).length
                    : 0} words
                </span>

                <span>{noteStatus}</span>
              </div>

              <button
                className="action-button"
                onClick={() => {
                  if (window.confirm('Delete all your notes?')) {
                    saveNotes('')
                  }
                }}
              >
                Clear notes
              </button>
            </>
          )}

          {/* JSON EDITOR */}

          {activeTool === 'json' && (
            <>
              <h1>JSON Editor</h1>
              <p>Format, validate and minify your JSON data.</p>

              <textarea
                className="editor code-editor"
                placeholder='{"hello": "world"}'
                aria-label="JSON input"
                spellCheck={false}
                value={json}
                onChange={e => {
                  setJson(e.target.value)
                  setMessage('')
                }}
              />

              <div className="actions">
                <button onClick={() => formatJson()}>
                  Format JSON
                </button>

                <button onClick={() => formatJson(true)}>
                  Minify
                </button>

                <button onClick={copyJson}>
                  Copy
                </button>

                <button
                  onClick={() => {
                    setJson('')
                    setMessage('')
                  }}
                >
                  Clear
                </button>
              </div>

              <p
                role="status"
                className={hasError ? 'error' : 'success'}
              >
                {message}
              </p>
            </>
          )}

          {/* PDF TOOLS */}

          {activeTool === 'pdf' && (
            <PdfTools />
          )}

          {/* ABOUT PAGE */}

          {activeTool === 'about' && (
            <>
              <h1>About Hitch Lab</h1>

              <p>
                Hitch Lab is a small independent project
                where I build useful tools for everyday life
                and software development.
              </p>

              <p>
                The idea is simple: create things that are
                easy to use, accessible and free for everyone.
              </p>

              <p>
                Built and maintained by Orgil in Finland.
              </p>

              <a
                className="github-link"
                href="https://github.com/Hitch469"
                target="_blank"
                rel="noopener noreferrer"
              >
                View GitHub <ArrowUpRight size={16} />
              </a>
            </>
          )}
        </section>
      )}

      <footer>
        <span>Made for everyone, by Orgil.</span>
        <span>Hitch Lab · 2026</span>
      </footer>
    </main>
  )
}

export default App
