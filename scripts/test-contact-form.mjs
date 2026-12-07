#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const source = fs.readFileSync("assets/js/ngp-contact-form.min.js", "utf8");
async function run(responseOk) {
  const listeners = {}, dispatched = [];
  const status = { textContent: "" };
  const button = { disabled: false, textContent: "Send Enquiry" };
  const form = {
    id: "ngp-contact-form", action: "https://formspree.io/f/mrpqodbn",
    dataset: {}, checkValidity: () => true,
    querySelector: () => button, addEventListener: (name, fn) => { listeners[name] = fn; },
    reset: () => { form.wasReset = true; }
  };
  const document = {
    readyState: "complete",
    getElementById: (id) => id === "ngp-contact-form" ? form : status,
    addEventListener: (name, fn) => { listeners["document:" + name] = fn; },
    dispatchEvent: (event) => dispatched.push(event)
  };
  const context = {
    document, window: {}, FormData: function () {},
    CustomEvent: function (name, options) { this.type = name; this.detail = options.detail; },
    fetch: async (url, options) => {
      assert.equal(url, form.action);
      assert.equal(options.method, "POST");
      assert.equal(options.headers.Accept, "application/json");
      return { ok: responseOk };
    }
  };
  vm.runInNewContext(source, context);
  await listeners.submit({ preventDefault() {} });
  return { status: status.textContent, dispatched, reset: form.wasReset, button };
}
const success = await run(true);
assert.match(success.status, /received by NGP/);
assert.equal(success.dispatched.length, 1);
assert.equal(success.dispatched[0].type, "ngp:form-success");
assert.equal(success.reset, true);
const failure = await run(false);
assert.match(failure.status, /could not confirm delivery/);
assert.equal(failure.dispatched.length, 0);
assert.equal(failure.reset, undefined);
console.log("PASS Formspree success emits one confirmed-lead event; failure emits none and preserves form values.");
