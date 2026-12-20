# Open a file in your editor

`/view` opens the working directory in Zed. Pass a relative or absolute path to open a file instead:

```text
/view src/main.ts
```

To use another installed editor, add this to your personal `~/.pi/agent/settings.json`:

```json
{
  "view": {
    "editor": "code",
    "args": ["--reuse-window"]
  }
}
```

Use an executable on `PATH` or its full path. Arguments precede the target path. Changes apply on the next `/view`. Project settings can’t choose the executable.
