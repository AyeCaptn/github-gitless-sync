import * as assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const proxyquire = require("proxyquire").noCallThru();

const MetadataStore = proxyquire("./metadata-store", {
  obsidian: { normalizePath: (path: string) => path },
}).default;

test("holds metadata writes until paused work settles", async () => {
  const writes: string[] = [];
  const store = new MetadataStore({
    configDir: ".obsidian",
    adapter: {
      write: async (_path: string, content: string) => {
        writes.push(content);
      },
    },
  });
  store.reset();

  let finishGit = () => {};
  const gitDone = new Promise<void>((resolve) => {
    finishGit = resolve;
  });
  const paused = store.withWritesPaused(() => gitDone);
  const save = store.save();

  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(writes.length, 0);

  finishGit();
  await paused;
  await save;
  assert.equal(writes.length, 1);
});

test("resumes writes after paused work fails", async () => {
  const writes: string[] = [];
  const store = new MetadataStore({
    configDir: ".obsidian",
    adapter: {
      write: async (_path: string, content: string) => {
        writes.push(content);
      },
    },
  });
  store.reset();

  await assert.rejects(
    store.withWritesPaused(async () => {
      throw new Error("git failed");
    }),
    /git failed/,
  );
  await store.save();
  assert.equal(writes.length, 1);
});
