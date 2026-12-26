# AEO Inspector · Business identity check

An AI answer says Portland, Maine, but the booking link points to Oregon. Would a brand mention count catch that?

This skill compares answers you have already saved with facts you approve. It separates branch mistakes, unsupported promises and ambiguous evidence. It drafts a client correction and retest. It makes no external requests. Your AI client's own terms and usage limits still apply.

[Try the fictional case](plugins/aeo-inspector/skills/check-business-identity/examples.md) · [Copy the brief](plugins/aeo-inspector/skills/check-business-identity/brief.md) · [Privacy](PRIVACY.md)

[Facilitate a client review](workshop) with six editable Excalidraw cards and a printable worksheet.

## Install in Codex

In a recent Codex CLI with plugin support, run the following commands. Restart Codex after installation.

```sh
codex plugin marketplace add dario933/aeo-inspector-identity@v1.0.0
codex plugin add aeo-inspector@aeo-inspector-tools
```

Alternatively, ask the Codex skill installer to install just the [skill folder](https://github.com/dario933/aeo-inspector-identity/tree/v1.0.0/plugins/aeo-inspector/skills/check-business-identity). The portable plugin root is [plugins/aeo-inspector](plugins/aeo-inspector).

## Start here

> Use AEO Inspector to show the fictional Portland case. Give me a correction I can show a client and the evidence I still need.

For a real review, supply the original question, market, answer, link destinations and dated approved facts. Remove personal information first. A matched URL does not establish that a website loads or that the source supports the answer.

For a separate website review, open the [AEO Inspector agency assessment](https://aeoinspector.com/for-agencies?utm_source=placement-2033). The skill never submits a website automatically.

Published by Orion CMD LLC. [MIT license](LICENSE). The brand and logo belong to their owner.
