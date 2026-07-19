const assert = require("assert");
const fs = require("fs");
const vm = require("vm");

const source = fs.readFileSync(__dirname + "/injectScript.js", "utf8");
const context = { console, String };
vm.runInNewContext(source, context);
const sameJson = (actual, expected) => assert.strictEqual(JSON.stringify(actual), JSON.stringify(expected));

(async () => {
  sameJson(context.parseCsv("language,title\nvi,Tieu de"), [
    ["language", "title"],
    ["vi", "Tieu de"],
  ]);

  sameJson(context.parseCsv('"language","title"\n"en","Hello, world"\n"vi","Dong 1\nDong 2"'), [
    ["language", "title"],
    ["en", "Hello, world"],
    ["vi", "Dong 1\nDong 2"],
  ]);

  sameJson(await context.createDataSub("0:00:00,0:00:02|Hello;0:00:02,0:00:04|World"), [
    "0:00:00.000,0:00:02.000\r\nHello",
    "0:00:02.000,0:00:04.000\r\nWorld",
  ]);

  sameJson(await context.createDataSub("0:00:00|Hello;0:00:05|World"), [
    "0:00:00.000,0:00:05.000\r\nHello",
    "0:00:05.000,0:00:15.000\r\nWorld",
  ]);

  const tracklist = await context.createDataSub("Tracklist 00:00: Wagner - Parsifal 07:24: Tchaikovsky - Overture 48: 27: Chopin - Waltz");
  assert.strictEqual(tracklist.length, 3);
  assert.ok(tracklist[0].startsWith("0:00:00.000,0:07:24.000\r\nWagner - Parsifal"));
  assert.ok(tracklist[2].startsWith("0:48:27.000,0:48:37.000\r\nChopin - Waltz"));

  sameJson(await context.createDataSub("No timestamp text"), [
    "0:00:00.000,0:00:10.000\r\nNo timestamp text",
  ]);

  assert.strictEqual(context.hasFullOAuthConfig({
    testAccessToken: "expired-token",
    oauthClientId: "client",
    oauthClientSecret: "secret",
    oauthRefreshToken: "refresh",
  }), true);
  assert.strictEqual(context.normalizeSheetName("1"), "1");
  assert.strictEqual(context.buildSheetCacheKey({ spreadsheetId: "abc", gid: "0" }, "1"), "abc|1");
  assert.ok(context.getPermissionError("The caller does not have permission").includes("không có quyền"));
  assert.strictEqual(context.quoteShell("a'b"), "'a'\\''b'");
  console.log("sheet parsing ok");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
