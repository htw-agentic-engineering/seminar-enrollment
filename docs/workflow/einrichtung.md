# Einrichtung: mit dem eigenen OpenCode mitarbeiten

Einmal pro Rechner, danach reicht `git pull`. Agenten, Befehle und Regeln liegen im Repo und gelten automatisch,
sobald du OpenCode in diesem Ordner startest. Deine privaten Einstellungen bleiben unverändert.

## 1. Programme installieren

| Programm | Prüfen | Hinweis |
| --- | --- | --- |
| Node.js 24 | `node -v` | |
| Git | `git --version` | `git config user.name` muss gesetzt sein, der Name steht bei jeder Freigabe |
| GitHub CLI | `gh --version` | |
| OpenCode 1.19.6 | `opencode --version` | `npm install -g opencode-ai@1.19.6` |

Unter Windows muss OpenCode über npm installiert sein. Liegt es woanders, setze `OPENCODE_BIN` auf den Pfad zur `opencode.exe`.

## 2. Bei GitHub anmelden

```
gh auth login
gh auth refresh -s project
```

Der zweite Befehl erlaubt den Zugriff auf das Board. Du brauchst außerdem Schreibrechte im Repo und auf dem Board.

## 3. Repo holen

```
git clone <Adresse des Repos>
cd <Ordner>
npm ci
npm run setup
```

`npm run setup` schaltet ein, dass nach einem `git pull` mit neuen Änderungen die nächsten Issues erscheinen.

## 4. Modelle einrichten

Wähle einen der beiden Wege.

### Weg A: SAIA (so ist das Repo eingestellt)

1. Plugin `saia.ts` nach `~/.config/opencode/plugins/` kopieren (Windows: `C:\Users\<Name>\.config\opencode\plugins\`).
   Die Datei liegt nicht im Repo, frag im Team danach.
2. Eigenen Schlüssel als Umgebungsvariable setzen, danach ein **neues** Terminal öffnen:
   - Windows: `setx SAIA_API_KEY "<dein Schlüssel>"`
   - macOS: `export SAIA_API_KEY="<dein Schlüssel>"` in `~/.zshrc`

### Weg B: eigener Anbieter

1. In OpenCode anmelden: `opencode auth login`
2. Modellnamen nachsehen: `opencode models`
3. Modelle der Agenten nur für dich überschreiben. Vor dem Start im selben Terminal:

   PowerShell:
   ```powershell
   $env:OPENCODE_CONFIG_CONTENT = '{"agent":{"test-writer":{"model":"<anbieter/modell>"},"implementer":{"model":"<anbieter/modell>"},"reviewer":{"model":"<anbieter/modell>"},"review-check":{"model":"<anbieter/modell>"},"abschluss":{"model":"<anbieter/modell>"}}}'
   ```
   macOS, Linux, Git Bash:
   ```bash
   export OPENCODE_CONFIG_CONTENT='{"agent":{"test-writer":{"model":"<anbieter/modell>"},"implementer":{"model":"<anbieter/modell>"},"reviewer":{"model":"<anbieter/modell>"},"review-check":{"model":"<anbieter/modell>"},"abschluss":{"model":"<anbieter/modell>"}}}'
   ```

Die Rechte der Agenten bleiben dabei gleich. Ändere die Modelle nicht in `.opencode/agents/`, sonst gilt es für alle.
Über `OPENCODE_CONFIG` oder `~/.config/opencode/opencode.json` klappt es nicht, dort gewinnt das Repo.
Bei eigenen Anbietern gehen Issue-Texte und Code an diesen Anbieter, und die Kosten trägst du.

## 5. Prüfen

| Befehl | Erwartung |
| --- | --- |
| `npm run next` | Liste der nächsten Issues, ohne „Board nicht lesbar“ |
| `opencode models` | deine Modelle, bei Weg A mit `saia/…` |
| `npm run typecheck` | keine Ausgabe nach dem Befehl |

Klappt alles, geht es weiter mit [Agenten im Terminal](agenten-im-terminal.md).
**Vorsicht:** `npm run start-issue -- <Nr>` ist kein Probelauf. Es weist dir das Issue zu, schiebt die Karte auf dem Board und legt einen Branch an.

## Wenn etwas nicht klappt

| Problem | Lösung |
| --- | --- |
| „Board nicht lesbar“ | `gh auth refresh -s project`. Hilft das nicht, fehlt der Zugriff auf das Board |
| `npm run next` gibt es nicht | falscher oder alter Stand: `git switch main`, dann `git pull` |
| „Model not found“ | Weg A: Plugin und Schlüssel prüfen, neues Terminal öffnen. Weg B: Modellnamen mit `opencode models` vergleichen |
| Meldung mit E1 bis E5 | [Fehlercodes](fehlercodes.md) |

Schlüssel und Passwörter gehören nie ins Repo, in Issues oder in Pull Requests.
