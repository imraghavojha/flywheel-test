import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the Plan Rescue experience", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Plan Rescue · AiTrainingPlan<\/title>/i);
  assert.match(html, /Your plan can move/);
  assert.match(html, /Reveal the adaptive training demo/);
  assert.match(html, /data-story-stage="0"/);
  assert.match(html, /Adapt my week/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/);
});

test("ships the supplied motion asset and social card", async () => {
  await Promise.all([
    access(new URL("../public/hero-loop.mp4", import.meta.url)),
    access(new URL("../public/hero-poster.jpg", import.meta.url)),
    access(new URL("../public/og.png", import.meta.url)),
  ]);
});
