<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/flask-dark.svg">
  <img src="docs/flask-light.svg" width="100%" alt="Hitch Lab — Useful little things.">
</picture>

<p align="center">
  <a href="https://hitch469.github.io/HitchLab/"><strong>Open Hitch Lab ↗</strong></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://github.com/Hitch469/HitchLab/issues/new">Report an issue or suggest a tool</a>
</p>

---

I started Hitch Lab because I wanted to rearrange a few PDF pages without uploading the file anywhere. Now it’s where I keep the little tools I use at home, at the office and while studying.

I'm gradually adding more tools as I come across everyday tasks that could be made a little easier.

## Available tools

| Tool | What you can do |
|:-----|:----------------|
| **PDF Tools** | Merge, extract, rotate, delete and reorder PDF pages. Preview the result before downloading. |
| **Quick Notes** | Write and save notes locally in your browser. |
| **Color Studio** | Create color palettes, generate gradients, extract colors from images and check contrast. |

<details>
<summary><strong>Preview Color Studio</strong></summary>

<br>

![Color Studio](docs/color-studio.png)

</details>

## Privacy

Hitch Lab is designed to work directly in your browser.

- PDF files are processed locally.
- Notes are saved in your browser's local storage.
- No account is required.
- The current tools are free to use.

Clearing your browser's site data will also remove your saved notes, so keep a separate copy of anything important.

## What's next

I'm currently planning to add a QR generator and an image editor.

Having spent six years in civil engineering, I also want to build a few tools I would have found useful on construction sites, such as material calculators and daily work logs.

## Roadmap

The following is a collection of tools I'd like to build over time. Some are already available, while others are ideas for future development.

<details>
<summary><strong>01 — Documents & Office</strong></summary>

- [x] PDF Tools
- [ ] PDF Editor
- [ ] PDF Compressor
- [ ] Image to PDF
- [ ] PDF to Image
- [ ] Document Scanner
- [ ] Signature Maker
- [ ] Invoice Generator
- [ ] CV Builder
- [ ] OCR Text Extractor

</details>

<details>
<summary><strong>02 — Image & Design</strong></summary>

- [x] Color Studio
- [ ] Image Studio
- [ ] Image Compressor
- [ ] Image Converter
- [ ] Background Remover
- [ ] Watermark Maker
- [ ] Screenshot Editor
- [ ] Photo Collage
- [ ] Passport Photo Maker
- [ ] QR Generator

</details>

<details>
<summary><strong>03 — Productivity & Study</strong></summary>

- [x] Quick Notes
- [ ] Task Manager
- [ ] Pomodoro Timer
- [ ] Weekly Planner
- [ ] Flashcards
- [ ] Word Counter
- [ ] Mind Map
- [ ] Text to Speech
- [ ] Voice Recorder
- [ ] Presentation Timer

</details>

<details>
<summary><strong>04 — Everyday Calculators</strong></summary>

- [ ] Unit Converter
- [ ] Currency Converter
- [ ] Percentage Calculator
- [ ] Date Calculator
- [ ] Age Calculator
- [ ] Working Hours Calculator
- [ ] Salary Calculator
- [ ] Expense Tracker
- [ ] Bill Splitter
- [ ] Time Zone Converter

</details>

<details>
<summary><strong>05 — Engineering & Construction</strong></summary>

- [ ] Concrete Calculator
- [ ] Paint Calculator
- [ ] Flooring Calculator
- [ ] Brick Calculator
- [ ] Material Cost Calculator
- [ ] Area & Volume Calculator
- [ ] Scale Converter
- [ ] Slope Calculator
- [ ] Rebar Weight Calculator
- [ ] Construction Work Log

</details>

<details>
<summary><strong>06 — Files & Media</strong></summary>

- [ ] ZIP Creator
- [ ] ZIP Extractor
- [ ] Bulk File Renamer
- [ ] Audio Converter
- [ ] Audio Trimmer
- [ ] Video Compressor
- [ ] Video to GIF
- [ ] Screen Recorder
- [ ] File Size Calculator
- [ ] Metadata Remover

</details>

## Technology

| Area | Technology |
|:-----|:-----------|
| Frontend | React, TypeScript |
| Build tools | Vite |
| Styling | CSS |
| PDF processing | PDF-lib |
| Icons | Lucide React, React Icons |
| Animations | Motion |
| Deployment | GitHub Pages, GitHub Actions |

## Running locally

You'll need Node.js 24 and npm installed.

### Clone the repository

```bash
git clone https://github.com/Hitch469/HitchLab.git
cd HitchLab
```

### Install dependencies

```bash
npm ci
```

### Start the development server

```bash
npm run dev
```

Open the local address displayed in your terminal.

### Check the code

```bash
npm run lint
```

### Build for production

```bash
npm run build
```

The production files will be generated in the `dist` directory.

## Development

I work on Hitch Lab alongside my ICT studies. Each new tool gives me a chance to learn something different, whether it's working with files, browser APIs, user interfaces or software architecture.

I use AI-assisted development to explore ideas, troubleshoot problems and understand how different approaches work.

## Feedback

If you find a bug or have an idea for a useful tool, feel free to [open an issue](https://github.com/Hitch469/HitchLab/issues).

---

<p align="center">
  <strong>Hitch Lab · Useful little things.</strong>
  <br>
  Made by <a href="https://github.com/Hitch469">Munkh-Orgil</a> in Lappeenranta, Finland.
</p>
