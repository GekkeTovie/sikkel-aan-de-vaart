# Examples: the smallest start set

`three-residents/` is a self-contained starter for the Sikkel loop: a new town with an empty state (day 0, no standing rule, no editions) and three fixed residents. It does not import the main app, so you can copy the folder and grow your own town from it.

| File | What it is |
| --- | --- |
| `town.json` | Town name, motto, newspaper, three residents, `emptyState`, and one example rule. |
| `run.mjs` | Dependency-free Node 20+ script: builds the residents prompt and the newspaper prompt, validates the replies, and makes at most two Pollinations calls per rule. |
| `index.html` | Static view of the empty town with three resident cards. Serve it over HTTP to load `town.json`. |

## Try it

```bash
cd examples/three-residents
node run.mjs --dry-run
```

That prints the two prompts and makes no calls. To run one real turn from your own Pollinations balance:

```bash
POLLINATIONS_TOKEN=sk_... node run.mjs --rule="Every Saturday, all boats on the Bend must be named after a cheese."
```

Optional: `POLLINATIONS_MODEL=google/gemini-2.5-flash-lite` switches model. The token is read from the environment only; do not put a secret key in frontend code or commit it.

## Make it yours

1. Rename the town and replace the residents in `town.json`. Keep a stable `id` per resident; the prompts ask for one reaction per `id` in order.
2. Prove any new cast in real life: give each resident a job, a place, a character, a secret and a voice, because those five fields are what make reactions feel like people instead of random jokes.
3. Run the prompts against a few rules and tighten the wording. The "player's rule is law" line, distinct consequences, and the safety refusal are the three parts worth keeping.
4. Swap the dry-run prompt builder for your own UI, and pass the validated reactions to a newspaper prompt. The full production version of this loop, with eight residents, refusals, URL sharing and validation limits, is in `../src/engine`.
