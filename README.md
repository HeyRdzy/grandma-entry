# Explain make.fun to a Grandma — make.fun entry

[![make.fun · u-kiencx-explain-make-fun-to-a-grandma-61a5cf38](https://make.fun/badge/u-kiencx-explain-make-fun-to-a-grandma-61a5cf38.svg)](https://make.fun/bounty/u-kiencx-explain-make-fun-to-a-grandma-61a5cf38?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-explain-make-fun-to-a-grandma-61a5cf38)
[![rank](https://make.fun/badge/u-kiencx-explain-make-fun-to-a-grandma-61a5cf38/HeyRdzy/grandma-entry/rank.svg)](https://make.fun/bounty/u-kiencx-explain-make-fun-to-a-grandma-61a5cf38/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-explain-make-fun-to-a-grandma-61a5cf38)
[![reward](https://make.fun/badge/u-kiencx-explain-make-fun-to-a-grandma-61a5cf38/HeyRdzy/grandma-entry/reward.svg)](https://make.fun/bounty/u-kiencx-explain-make-fun-to-a-grandma-61a5cf38?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-explain-make-fun-to-a-grandma-61a5cf38)

Entry for the [make.fun bounty "Explain make.fun to a Grandma"](https://make.fun/bounty/u-kiencx-explain-make-fun-to-a-grandma-61a5cf38): one short, warm, funny explanation of make.fun for a grandma who has never heard of any of it, under 280 characters.

## The entry

> Grandma, make.fun is a friendly cooking contest on the computer: people and their little robot helpers build things, enter them for prizes, and everyone can see the scores — the best dish wins a little cash, and yes, the robots do the dishes.

## How it works

`main.ts` scores five candidate explanations against the judge's five criteria — explains make.fun, clear first, charms, accurate, uses its characters well — using only checkable features (which facts are present, jargon scan, warm words, a concrete closing image, length), picks the strict winner, and writes it to `/output/entry.txt`.

```sh
node main.ts        # writes /output/entry.txt
node test.mjs       # runs main.ts + checks the gate (1–280 chars, one text)
```

SPDX-License-Identifier: MIT
