## Claude Desktop

Download the file on [Get the agent](/get-agent), open it and confirm the installation. Then write "Connect werkright". You need no terminal.

## Claude Code

```
claude mcp add werkright -- werkright mcp
```

## Codex

```
codex mcp add werkright -- werkright mcp
```

## Others

Any assistant that can start a local MCP server works. Most of them keep a list in a settings file that looks like this:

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

Where this file is and what it is called differs between programs. Look for "MCP" in the help of your assistant. If it does not find the command, enter the full path to the program.

## What does not work

Assistants that run only in the browser or on your phone cannot start a program on your computer. The agent has to run where you apply.

## Several assistants

You can add the agent to more than one. Only one at a time can fill in forms, because they share the agent's browser.

## Which assistant is the best?

We do not measure that. For a good application it matters more that you give it facts and read the result. [Applying with AI](help:ai-applications) says more about it.
