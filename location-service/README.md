# AEO Inspector place check

Use the [browser form](https://aeo-inspector-places.netlify.app/) to compare a city and state in your browser. The [86-second demo](https://aeo-inspector-places.netlify.app/demo.mp4) shows five examples and three situations where the AI client should skip the tool. The client scenario is fictional.

For a remote client that supports Streamable HTTP, use `https://aeo-inspector-places.netlify.app/mcp` with no authentication. The one read-only tool, `lookup_us_place`, accepts `{"place":"Portland","state":"ME"}`. Omit the state to search for all namesakes. The interface accepts POST requests. A browser GET to the tool endpoint returns 405 by design.

The data covers Census places across the 50 states, DC and Puerto Rico. See [source and limitations](lookup/README.md) and [privacy](../PRIVACY.md). Only a place name and optional state code belong in a lookup.

## Local checks

Use Node.js 22 or later. No runtime dependencies or third-party data API are required. From this folder, run `node --test test.mjs lookup/lookup.test.mjs` and `node prepare.mjs` to copy the browser index and icon. The server reads the same data. The demo video and any publisher ownership challenge are supplied separately at deployment. Retrieve the public MP4 from the link above for a standalone copy. Never include credentials or private client records in a deployment.

The MIT license applies to the code. Data credit goes to the US Census Bureau. Orion CMD LLC owns the AEO Inspector brand.

## Packaging for OpenAI

The repository uses the portable Agent Plugins 1.0.0 schema in `plugins/aeo-inspector/mcp.json`. The OpenAI submission ZIP adds `extensions["com.openai"].auth.type` with the value `none` to the `aeo-places` server entry as required by the [OpenAI upload instructions](https://developers.openai.com/plugins/deploy/submission). The endpoint is identical and requires no credentials.
