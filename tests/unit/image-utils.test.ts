import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inspectImage, isValidUploadPath, safeImage } from "../../src/lib/image-utils";
import { escapeHtml, singleLine } from "../../src/lib/utils";
import { pageSchemas } from "../../src/lib/content-spec";
import { DEFAULT_PAGES } from "../../src/lib/defaults";

test("detects real PNG and dimensions", () => {
  const info = inspectImage(readFileSync("tests/fixtures/small.png"));
  assert.deepEqual(info, { mime: "image/png", ext: "png", width: 400, height: 300 });
});

test("rejects fake images", () => {
  assert.equal(inspectImage(readFileSync("tests/fixtures/fake.png")), null);
});

test("upload paths reject traversal", () => {
  assert.equal(isValidUploadPath("pages", "abc12345-ff.png"), true);
  for (const f of ["../x.png", "..%2fx.png", "a/b.png", "x.svg", "X.PNG"]) assert.equal(isValidUploadPath("pages", f), false, f);
  assert.equal(isValidUploadPath("secrets", "abc12345-ff.png"), false);
});

test("legacy local image paths fall back to the placeholder", () => {
  assert.equal(safeImage("/uploads/old.jpg"), "/images/placeholder.svg");
  assert.equal(safeImage(""), "");
});

test("html escaping and header sanitizing", () => {
  assert.equal(escapeHtml(`<a href="x">'`), "&lt;a href=&quot;x&quot;&gt;&#39;");
  assert.equal(singleLine("a\r\nBcc: b"), "a Bcc: b");
});

test("approved default content passes every page schema", () => {
  for (const [slug, schema] of Object.entries(pageSchemas)) {
    const r = schema.safeParse(DEFAULT_PAGES[slug as keyof typeof DEFAULT_PAGES]);
    assert.equal(r.success, true, `${slug}: ${JSON.stringify(r.error?.issues?.[0])}`);
  }
});
