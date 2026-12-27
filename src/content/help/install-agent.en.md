## What you need

- A Windows, macOS or Linux computer with Chrome, Edge, Brave or Chromium.
- An AI assistant that can start a local MCP server, for example Claude Desktop, Claude Code or Codex. An assistant that runs only in the browser cannot start the agent.
- An account here. The free plan includes two applications through the agent within 24 hours.

## Install it

**Claude Desktop** needs no terminal. Download the file on [Get the agent](/get-agent), open it and confirm the installation in Claude.

**Everything else** takes one command. [Get the agent](/get-agent) shows the right one for your system, for example Homebrew, Scoop or a package for your Linux.

## Connect it

In Claude Desktop write "Connect werkright". With a terminal run:

```
werkright login
```

Your browser opens this website, and you approve the agent once. It then asks whether it may report failed forms on its own. You can say no.

## Add it to your assistant

In Claude Code:

```
claude mcp add werkright -- werkright mcp
```

Other assistants have a list of MCP servers in their settings. Enter `werkright` as the command and `mcp` as its argument.

## Check that it works

```
werkright status
```

It shows the version and what your computer is missing. After that, make your [first application](help:first-application) as a dry run.

## The warning at the first start

If you download the program in the browser, Windows and macOS warn about an unknown developer, because it is not signed yet. On Windows choose "More info" and then "Run anyway". On macOS open System Settings, then "Privacy & Security", and choose "Open Anyway". The source code is public, and every release lists the checksums of its files.

## Remove it

Uninstall the program the way you installed it. Then disconnect it under [Settings](/settings), its key stops working at once.
