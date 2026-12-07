#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
const source = fs.readFileSync("worker/index.js", "utf8");
const moduleUrl = "data:text/javascript;base64," + Buffer.from(source).toString("base64");
const { default: worker } = await import(moduleUrl);
const assetPaths = [];
const env = { ASSETS: { fetch: async (request) => {
  assetPaths.push(new URL(request.url).pathname);
  return new Response("asset", { status: 200 });
} } };
async function request(url, method = "GET") {
  return worker.fetch(new Request(url, { method }), env);
}
for (const method of ["GET", "HEAD"]) {
  const response = await request("https://api.ngpintegratedservices.com/private?x=1", method);
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), "https://ngpintegratedservices.com/");
}
const post = await request("https://api.ngpintegratedservices.com/private", "POST");
assert.equal(post.status, 404);
assert.equal(post.headers.get("cache-control"), "no-store");
assert.equal(post.headers.get("x-content-type-options"), "nosniff");
assert.equal(await post.text(), "No API service is configured on this hostname.");
const www = await request("https://www.ngpintegratedservices.com/contact/");
assert.equal(www.status, 301);
assert.equal(www.headers.get("location"), "https://ngpintegratedservices.com/contact");
const http = await request("http://ngpintegratedservices.com/contact");
assert.equal(http.status, 301);
assert.equal(http.headers.get("location"), "https://ngpintegratedservices.com/contact");
const asset = await request("https://ngpintegratedservices.com/contact");
assert.equal(asset.status, 200);
assert.deepEqual(assetPaths, ["/contact"]);
console.log("PASS Worker API-host fail-closed behaviour and canonical redirects.");
