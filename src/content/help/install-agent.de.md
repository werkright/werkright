## Was du brauchst

- Einen Computer mit Windows, macOS oder Linux und Chrome, Edge, Brave oder Chromium.
- Einen KI-Assistenten, der einen lokalen MCP-Server starten kann, zum Beispiel Claude Desktop, Claude Code oder Codex. Ein Assistent, der nur im Browser läuft, kann den Agent nicht starten.
- Ein Konto hier. Kostenlos sind zwei Bewerbungen über den Agent innerhalb von 24 Stunden.

## Installieren

**Claude Desktop** braucht kein Terminal. Lade die Datei unter [Agent installieren](/get-agent) herunter, öffne sie und bestätige die Installation in Claude.

**Alles andere** braucht einen Befehl. Unter [Agent installieren](/get-agent) steht der richtige für dein System, zum Beispiel für Homebrew, Scoop oder als Paket für dein Linux.

## Verbinden

Schreib in Claude Desktop „Verbinde werkright“. Mit einem Terminal führst du das aus:

```
werkright login
```

Dein Browser öffnet diese Website, und du gibst den Agent einmal frei. Danach fragt er, ob er Fehler bei Formularen von selbst melden darf. Du kannst nein sagen.

## Deinem Assistenten hinzufügen

In Claude Code:

```
claude mcp add werkright -- werkright mcp
```

Andere Assistenten haben in ihren Einstellungen eine Liste für MCP-Server. Trag dort `werkright` als Befehl und `mcp` als Argument ein.

## Prüfen, ob es geht

```
werkright status
```

Das zeigt die Version und was auf deinem Computer fehlt. Mach danach deine [erste Bewerbung](help:first-application) als Probelauf.

## Die Warnung beim ersten Start

Lädst du das Programm im Browser herunter, warnen Windows und macOS vor einem unbekannten Entwickler, weil es noch nicht signiert ist. Unter Windows wählst du „Weitere Informationen“ und dann „Trotzdem ausführen“. Unter macOS öffnest du in den Systemeinstellungen „Datenschutz & Sicherheit“ und wählst „Dennoch öffnen“. Der Quellcode ist öffentlich, und zu jeder Version gibt es die Prüfsummen der Dateien.

## Entfernen

Deinstalliere das Programm so, wie du es installiert hast. Trenne es dann unter [Einstellungen](/settings), sein Schlüssel funktioniert sofort nicht mehr.
