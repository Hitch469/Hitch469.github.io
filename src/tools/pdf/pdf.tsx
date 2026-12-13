
import { useEffect, useRef, useState } from 'react'
import { PDFDocument, degrees } from 'pdf-lib'
import {
  Files,
  Scissors,
  RotateCw,
  FileMinus,
  ListOrdered,
  UploadCloud,
  Download,
  ShieldCheck,
  ArrowUp,
  ArrowDown,
  X,
  FileText,
  Eye,
} from 'lucide-react'
import './pdf.css'

type Mode = 'merge' | 'extract' | 'rotate' | 'delete' | 'reorder'

type SelectedFile = {
  id: string
  file: File
  pages: number
}

type PdfResult = {
  blob: Blob
  filename: string
  pages: number
}

const operations = [
  {
    id: 'merge' as const,
    name: 'Merge PDF',
    description: 'Combine documents.',
    icon: Files,
    color: '#eeded9',
  },
  {
    id: 'extract' as const,
    name: 'Extract Pages',
    description: 'Save selected pages.',
    icon: Scissors,
    color: '#dce5ef',
  },
  {
    id: 'rotate' as const,
    name: 'Rotate PDF',
    description: 'Change page orientation.',
    icon: RotateCw,
    color: '#dce9df',
  },
  {
    id: 'delete' as const,
    name: 'Delete Pages',
    description: 'Remove unwanted pages.',
    icon: FileMinus,
    color: '#eee4d3',
  },
  {
    id: 'reorder' as const,
    name: 'Reorder Pages',
    description: 'Change the page order.',
    icon: ListOrdered,
    color: '#eadfec',
  },
]

function parsePages(
  input: string,
  total: number
): number[] {
  const result = new Set<number>()

  if (!input.trim()) {
    throw new Error('Please enter page numbers.')
  }

  for (const part of input.split(',')) {
    const value = part.trim()
    const match = value.match(/^(\d+)(?:\s*-\s*(\d+))?$/)

    if (!match) {
      throw new Error('Use page numbers such as 1,3,5-8.')
    }

    const start = Number(match[1])
    const end = match[2] ? Number(match[2]) : start

    if (start < 1 || end > total || start > end) {
      throw new Error(
        `Page numbers must be between 1 and ${total}.`
      )
    }

    for (let page = start; page <= end; page++) {
      if (result.has(page - 1)) {
        throw new Error(`Page ${page} is included twice.`)
      }

      result.add(page - 1)
    }
  }

  return [...result]
}

/* PDF PREVIEW COMPONENT */

function PdfPreview({
  blob,
  title,
}: {
  blob: Blob
  title: string
}) {
  const frameRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const url = URL.createObjectURL(blob)
    const frame = frameRef.current

    if (frame) {
      frame.src = url
    }

    return () => {
      if (frame) {
        frame.removeAttribute('src')
      }

      URL.revokeObjectURL(url)
    }
  }, [blob])

  return (
    <iframe
      ref={frameRef}
      title={title}
      className="pdf-preview-frame"
    />
  )
}

export default function PdfTools() {
  const [mode, setMode] = useState<Mode>('merge')
  const [files, setFiles] = useState<SelectedFile[]>([])
  const [pages, setPages] = useState('')
  const [rotation, setRotation] = useState(90)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  const [result, setResult] = useState<PdfResult | null>(null)
  const [originalId, setOriginalId] = useState('')
  const [previewTab, setPreviewTab] = useState<
    'original' | 'result' | 'compare'
  >('compare')

  const originalFile =
    files.find(item => item.id === originalId) || files[0]

  const totalPages = files.reduce(
    (total, item) => total + item.pages,
    0
  )

  function resetResult() {
    setResult(null)
    setMessage('')
    setError(false)
    setPreviewTab('compare')
  }

  function changeMode(next: Mode) {
    if (busy || next === mode) return

    setMode(next)
    setFiles([])
    setOriginalId('')
    setPages('')
    resetResult()
  }

  async function addFiles(incoming: File[]) {
    if (busy || incoming.length === 0) return

    setBusy(true)
    resetResult()

    try {
      const chosen =
        mode === 'merge' ? incoming : incoming.slice(0, 1)

      const loaded: SelectedFile[] = []

      for (const file of chosen) {
        if (!file.name.toLowerCase().endsWith('.pdf')) {
          throw new Error('Please select PDF files only.')
        }

        const document = await PDFDocument.load(
          await file.arrayBuffer()
        )

        const count = document.getPageCount()

        if (count === 0) {
          throw new Error('The PDF contains no pages.')
        }

        loaded.push({
          id: crypto.randomUUID(),
          file,
          pages: count,
        })
      }

      setFiles(previous =>
        mode === 'merge'
          ? [...previous, ...loaded]
          : loaded
      )

      setOriginalId(loaded[0].id)
      setPages('')
    } catch (err) {
      setError(true)
      setMessage(
        err instanceof Error
          ? err.message
          : 'Unable to open the PDF.'
      )
    } finally {
      setBusy(false)
    }
  }

  function removeFile(id: string) {
    setFiles(previous =>
      previous.filter(item => item.id !== id)
    )

    resetResult()
  }

  function moveFile(index: number, direction: number) {
    setFiles(previous => {
      const next = [...previous]
      const target = index + direction

      if (target < 0 || target >= next.length) {
        return previous
      }

      ;[next[index], next[target]] = [
        next[target],
        next[index],
      ]

      return next
    })

    resetResult()
  }

  /* CREATE EDITED PDF FOR PREVIEW */

  async function processPdf() {
    if (busy) return

    resetResult()

    if (files.length === 0) {
      setError(true)
      setMessage('Please select a PDF first.')
      return
    }

    if (mode === 'merge' && files.length < 2) {
      setError(true)
      setMessage('Select at least two PDF files.')
      return
    }

    setBusy(true)

    try {
      let output: PDFDocument

      if (mode === 'merge') {
        output = await PDFDocument.create()

        for (const item of files) {
          const source = await PDFDocument.load(
            await item.file.arrayBuffer()
          )

          const copied = await output.copyPages(
            source,
            source.getPageIndices()
          )

          copied.forEach(page => output.addPage(page))
        }
      } else {
        const source = await PDFDocument.load(
          await files[0].file.arrayBuffer()
        )

        const count = source.getPageCount()

        const selected =
          mode === 'rotate' && !pages.trim()
            ? source.getPageIndices()
            : parsePages(pages, count)

        if (mode === 'rotate') {
          output = source

          for (const index of selected) {
            const page = output.getPage(index)

            page.setRotation(
              degrees(
                (page.getRotation().angle + rotation) % 360
              )
            )
          }
        } else {
          output = await PDFDocument.create()

          let indexes = selected

          if (mode === 'delete') {
            indexes = source
              .getPageIndices()
              .filter(index => !selected.includes(index))
          }

          if (mode === 'reorder' && indexes.length !== count) {
            throw new Error(
              'Include every page exactly once.'
            )
          }

          if (indexes.length === 0) {
            throw new Error(
              'The resulting PDF must contain at least one page.'
            )
          }

          const copied = await output.copyPages(
            source,
            indexes
          )

          copied.forEach(page => output.addPage(page))
        }
      }

      const bytes = await output.save()

      const blob = new Blob(
        [new Uint8Array(bytes).buffer],
        { type: 'application/pdf' }
      )

      const filename =
        mode === 'merge'
          ? 'hitch-merged.pdf'
          : `${files[0].file.name.replace(/\.pdf$/i, '')}-${mode}.pdf`

      setResult({
        blob,
        filename,
        pages: output.getPageCount(),
      })

      setPreviewTab('compare')

      setMessage(
        `Preview ready. Your edited PDF contains ${output.getPageCount()} page(s).`
      )
    } catch (err) {
      setError(true)

      setMessage(
        err instanceof Error
          ? err.message
          : 'Unable to process the PDF.'
      )
    } finally {
      setBusy(false)
    }
  }

  /* DOWNLOAD ONLY AFTER USER CONFIRMATION */

  function downloadResult() {
    if (!result) return

    const url = URL.createObjectURL(result.blob)
    const link = document.createElement('a')

    link.href = url
    link.download = result.filename

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(
      () => URL.revokeObjectURL(url),
      30000
    )
  }

  return (
    <div className="pdf-workspace">
      <div className="pdf-heading">
        <h1>PDF Tools</h1>
        <p>Organize, edit and preview your PDF documents.</p>
      </div>

      <div className="pdf-operation-grid">
        {operations.map(operation => (
          <button
            key={operation.id}
            disabled={busy}
            aria-pressed={mode === operation.id}
            className={
              mode === operation.id
                ? 'pdf-operation active'
                : 'pdf-operation'
            }
            onClick={() => changeMode(operation.id)}
          >
            <div
              className="pdf-operation-icon"
              style={{ background: operation.color }}
            >
              <operation.icon size={23} strokeWidth={1.7} />
            </div>

            <strong>{operation.name}</strong>
            <small>{operation.description}</small>
          </button>
        ))}
      </div>

      <section className="pdf-panel">
        <h2>
          {operations.find(item => item.id === mode)?.name}
        </h2>

        <p className="pdf-hint">
          {mode === 'merge'
            ? 'Select two or more PDF files.'
            : 'Select the PDF document you want to edit.'}
        </p>

        <div
          className={
            dragging ? 'pdf-upload dragging' : 'pdf-upload'
          }
          onDragOver={event => {
            event.preventDefault()
            if (!busy) setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={event => {
            event.preventDefault()
            setDragging(false)

            if (!busy) {
              void addFiles(
                Array.from(event.dataTransfer.files)
              )
            }
          }}
        >
          <UploadCloud size={38} strokeWidth={1.5} />

          <h3>Drop your PDF files here</h3>

          <p>or select files from your device</p>

          <label className="pdf-select-button">
            {busy ? 'Please wait...' : 'Choose PDF files'}

            <input
              type="file"
              accept=".pdf,application/pdf"
              multiple={mode === 'merge'}
              disabled={busy}
              onChange={event => {
                const chosen = Array.from(
                  event.target.files || []
                )

                event.target.value = ''
                void addFiles(chosen)
              }}
            />
          </label>
        </div>

        {files.length > 0 && (
          <div className="pdf-file-list">
            <div className="pdf-list-heading">
              <strong>Selected files</strong>

              <span>
                {files.length} file(s) · {totalPages} pages
              </span>
            </div>

            {files.map((item, index) => (
              <div className="pdf-file" key={item.id}>
                <div className="pdf-file-icon">
                  <FileText size={23} />
                </div>

                <div className="pdf-file-info">
                  <strong>{item.file.name}</strong>

                  <small>
                    {item.pages} pages ·{' '}
                    {(item.file.size / 1024 / 1024).toFixed(2)} MB
                  </small>
                </div>

                <div className="pdf-file-actions">
                  {mode === 'merge' && (
                    <>
                      <button
                        disabled={busy || index === 0}
                        aria-label="Move file up"
                        onClick={() => moveFile(index, -1)}
                      >
                        <ArrowUp size={17} />
                      </button>

                      <button
                        disabled={
                          busy || index === files.length - 1
                        }
                        aria-label="Move file down"
                        onClick={() => moveFile(index, 1)}
                      >
                        <ArrowDown size={17} />
                      </button>
                    </>
                  )}

                  <button
                    disabled={busy}
                    aria-label="Remove file"
                    onClick={() => removeFile(item.id)}
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {mode !== 'merge' && (
          <div className="pdf-settings">
            <label htmlFor="pdf-page-numbers">
              {mode === 'delete'
                ? 'Pages to delete'
                : mode === 'reorder'
                  ? 'New page order'
                  : mode === 'rotate'
                    ? 'Pages to rotate'
                    : 'Pages to extract'}
            </label>

            <input
              id="pdf-page-numbers"
              value={pages}
              disabled={busy}
              onChange={event => {
                setPages(event.target.value)
                resetResult()
              }}
              placeholder={
                mode === 'reorder'
                  ? 'Example: 3,1,2'
                  : 'Example: 1,3,5-8'
              }
            />

            <small>
              {mode === 'rotate'
                ? 'Leave empty to rotate all pages.'
                : mode === 'reorder'
                  ? 'Include all pages in your preferred order.'
                  : 'Separate pages with commas or use page ranges.'}
            </small>

            {mode === 'rotate' && (
              <>
                <label htmlFor="pdf-rotation">
                  Rotation angle
                </label>

                <select
                  id="pdf-rotation"
                  value={rotation}
                  disabled={busy}
                  onChange={event => {
                    setRotation(Number(event.target.value))
                    resetResult()
                  }}
                >
                  <option value={90}>90° clockwise</option>
                  <option value={180}>180°</option>
                  <option value={270}>90° counterclockwise</option>
                </select>
              </>
            )}
          </div>
        )}

        <button
          className="pdf-download"
          disabled={
            busy ||
            files.length === 0 ||
            (mode === 'merge' && files.length < 2)
          }
          onClick={() => void processPdf()}
        >
          <Eye size={19} />

          {busy ? 'Processing...' : 'Preview changes'}
        </button>

        {message && (
          <div
            role="status"
            className={
              error
                ? 'pdf-message pdf-error'
                : 'pdf-message pdf-success'
            }
          >
            {message}
          </div>
        )}
      </section>

      {/* DOCUMENT PREVIEW WORKSPACE */}

      {originalFile && (
        <section className="pdf-preview-section">
          <div className="pdf-preview-header">
            <div>
              <h2>Document preview</h2>
              <p>Review your PDF before downloading.</p>
            </div>

            {result && (
              <div className="pdf-preview-tabs">
                {(
                  ['original', 'result', 'compare'] as const
                ).map(tab => (
                  <button
                    key={tab}
                    aria-pressed={previewTab === tab}
                    className={
                      previewTab === tab ? 'active' : ''
                    }
                    onClick={() => setPreviewTab(tab)}
                  >
                    {tab === 'original'
                      ? 'Original'
                      : tab === 'result'
                        ? 'Edited'
                        : 'Compare'}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            className={
              result && previewTab === 'compare'
                ? 'pdf-preview-grid compare'
                : 'pdf-preview-grid'
            }
          >
            {(!result || previewTab !== 'result') && (
              <div className="pdf-preview-card">
                <div className="pdf-preview-title">
                  <strong>Original PDF</strong>

                  <span>{originalFile.pages} pages</span>
                </div>

                {files.length > 1 && (
                  <select
                    className="pdf-preview-select"
                    aria-label="Choose original PDF to preview"
                    value={originalFile.id}
                    onChange={event =>
                      setOriginalId(event.target.value)
                    }
                  >
                    {files.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.file.name}
                      </option>
                    ))}
                  </select>
                )}

                <PdfPreview
                  blob={originalFile.file}
                  title="Original PDF preview"
                />
              </div>
            )}

            {result && previewTab !== 'original' && (
              <div className="pdf-preview-card">
                <div className="pdf-preview-title">
                  <strong>Edited PDF</strong>
                  <span>{result.pages} pages</span>
                </div>

                <PdfPreview
                  blob={result.blob}
                  title="Edited PDF preview"
                />
              </div>
            )}
          </div>

          {result && (
            <div className="pdf-result-footer">
              <div>
                <strong>{result.filename}</strong>

                <small>
                  {result.pages} pages ·{' '}
                  {(result.blob.size / 1024 / 1024).toFixed(2)} MB
                </small>
              </div>

              <button
                className="pdf-final-download"
                onClick={downloadResult}
              >
                <Download size={19} />
                Download PDF
              </button>
            </div>
          )}
        </section>
      )}

      <div className="pdf-privacy">
        <ShieldCheck size={20} />

        <span>
          Your files are processed locally in your browser.
          No file uploads to a server.
        </span>
      </div>
    </div>
  )
}
