# Contributing

## Patch notes (required)

For every push to the default branch that changes what people get, add an entry at the top of `CHANGELOG.md` (under any "Not released yet" section) **in the same commit**:

```
## Update YYYY-MM-DD
- What changed, in plain words a player of a game would get
- One line per change
- No rule codes or file names

*Noot / Claude / Gemini / GPT*
Restore point: `<commit>` (fill in after the commit, or leave for the next entry)
```

The credit line always starts with Noot (Ryan, who runs Ahead), on every version, then any AI that helped, in this order: Claude, Gemini, GPT. Example: `*Noot / Claude / Gemini*`. A version with no AI help is just `*Noot*`. Never leave Noot off.

Then push the same commit to the default branch, so GitHub and the changelog never fall behind the PC. Work left only on a side branch is listed under "Not released yet".
