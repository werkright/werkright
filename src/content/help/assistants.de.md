## Claude Desktop

Lade die Datei unter [Agent installieren](/get-agent) herunter, öffne sie und bestätige die Installation. Schreib dann „Verbinde werkright“. Ein Terminal brauchst du nicht.

## Claude Code

```
claude mcp add werkright -- werkright mcp
```

## Codex

```
codex mcp add werkright -- werkright mcp
```

## Andere

Jeder Assistent, der einen lokalen MCP-Server starten kann, funktioniert. Die meisten führen eine Liste in einer Einstellungsdatei, die so aussieht:

```
{
  "mcpServers": {
    "werkright": {
      "command": "werkright",
      "args": ["mcp"]
    }
  }
}
```

Wo diese Datei liegt und wie sie heißt, ist je nach Programm verschieden. Such in der Hilfe deines Assistenten nach „MCP“. Findet er den Befehl nicht, trag den ganzen Pfad zum Programm ein.

## Was nicht geht

Assistenten, die nur im Browser oder auf dem Handy laufen, können kein Programm auf deinem Computer starten. Der Agent muss dort laufen, wo du dich bewirbst.

## Mehrere Assistenten

Du kannst den Agent mehreren hinzufügen. Formulare ausfüllen kann immer nur einer, weil sie sich den Browser des Agents teilen.

## Welcher Assistent ist der beste?

Das messen wir nicht. Für eine gute Bewerbung zählt mehr, dass du ihm Fakten gibst und das Ergebnis liest. Mehr dazu steht unter [Bewerben mit KI](help:ai-applications).
