// Harte Grenzen für den Agenten `implementer` (siehe .opencode/agents/implementer.md).
//
// Zweite Sicherung neben den Rechten im Frontmatter des Agenten: Wird die Agent-Datei später
// falsch angepasst, gelten diese Grenzen trotzdem.
//
// OpenCode 1.x: Der Hook `tool.execute.before` kennt den Agenten nicht. `chat.params` läuft vor
// jeder Modellanfrage und liefert Sitzung und Agent. Daraus merken wir uns, welcher Agent in
// welcher Sitzung gerade arbeitet.

import type { Plugin } from "@opencode-ai/plugin"

// Bewusst ohne node:path und process: In .opencode/ sind keine Node-Typen installiert,
// und für die Pfadprüfung reicht reine Textverarbeitung.

const isAbsolute = (p: string): boolean => p.startsWith("/") || /^[a-z]:\//i.test(p)

// Löst "." und ".." auf. Ergebnis ohne führenden und abschließenden "/".
const normalizeSegments = (p: string): string[] => {
  const out: string[] = []
  for (const seg of p.split("/")) {
    if (seg === "" || seg === ".") continue
    if (seg === "..") {
      if (out.length > 0 && out[out.length - 1] !== "..") out.pop()
      else out.push("..")
    } else out.push(seg)
  }
  return out
}

const GUARDED_AGENT = "implementer"

// Relativ zum Projektstamm, mit "/" als Trenner.
const WRITE_ALLOWED: RegExp[] = [
  /^src\//,
  /^docs\/plans\/issue-\d+-umsetzung\.md$/,
]

// Genau diese Befehle, ohne Argumente. Keine Platzhalter:
// z. B. `git diff --output=<datei>` würde sonst Dateien schreiben.
const SHELL_ALLOWED = new Set([
  "npm test",
  "npm run typecheck",
  "git status",
  "git diff",
  "git diff --stat",
  "git diff --name-only",
])

const WRITE_TOOLS = new Set(["edit", "write", "multiedit", "patch", "apply_patch"])

export const ImplementerGuard: Plugin = async ({ worktree, directory }) => {
  const root = (worktree || directory).replace(/\\/g, "/")
  // Windows-Pfade (C:/…) vergleichen wir ohne Groß-/Kleinschreibung, wie das Dateisystem.
  const caseInsensitive = /^[a-z]:\//i.test(root)
  const fold = (s: string) => (caseInsensitive ? s.toLowerCase() : s)
  const rootSegs = normalizeSegments(fold(root))
  const agentBySession = new Map<string, string>()

  // Pfad relativ zum Projektstamm, mit "/" als Trenner. Beginnt mit "..", wenn er außerhalb liegt.
  const toRelative = (p: string): string => {
    const raw = fold(p.replace(/\\/g, "/"))
    const segs = isAbsolute(raw) ? normalizeSegments(raw) : normalizeSegments(fold(root) + "/" + raw)
    const insideRoot = rootSegs.every((s, i) => segs[i] === s)
    return insideRoot ? segs.slice(rootSegs.length).join("/") : "../" + segs.join("/")
  }

  const targetPaths = (args: any): string[] => {
    const found: string[] = []
    for (const key of ["filePath", "path", "file"]) {
      if (typeof args?.[key] === "string") found.push(args[key])
    }
    if (Array.isArray(args?.edits)) {
      for (const e of args.edits) if (typeof e?.filePath === "string") found.push(e.filePath)
    }
    const patch = args?.patchText ?? args?.patch ?? args?.input
    if (typeof patch === "string") {
      const re = /^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/gm
      for (const m of patch.matchAll(re)) found.push(m[1].trim())
    }
    return found
  }

  const block = (msg: string): never => {
    throw new Error(`[implementer-guard] ${msg} Hör auf und melde dem Menschen, was du tun wolltest.`)
  }

  return {
    "chat.params": async (input) => {
      agentBySession.set(input.sessionID, input.agent)
    },

    "tool.execute.before": async (input, output) => {
      if (agentBySession.get(input.sessionID) !== GUARDED_AGENT) return
      const args = output.args ?? {}

      if (WRITE_TOOLS.has(input.tool)) {
        const paths = targetPaths(args)
        if (paths.length === 0) block(`${input.tool}: Zielpfad nicht erkennbar, Schreiben blockiert.`)
        for (const p of paths) {
          const rel = toRelative(p)
          if (rel.startsWith("..") || !WRITE_ALLOWED.some((re) => re.test(rel))) {
            block(`Schreiben in "${rel}" ist nicht erlaubt. Erlaubt sind nur src/ und docs/plans/issue-<nr>-umsetzung.md.`)
          }
        }
      }

      if (input.tool === "bash") {
        const cmd = String(args.command ?? "").trim().replace(/\s+/g, " ")
        if (!SHELL_ALLOWED.has(cmd)) {
          block(`Shell-Befehl "${cmd}" ist nicht erlaubt. Erlaubt: ${[...SHELL_ALLOWED].join(", ")}.`)
        }
      }

      if (input.tool === "task") block("Subagenten sind nicht erlaubt.")
    },
  }
}
