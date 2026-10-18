import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { apiFetch } from "../src/services/apiFetch.js";
import { installServerErrorRedirect, reportServerError, retryFailedPage } from "../src/services/serverError.js";

const originalWindow = globalThis.window;
const originalFetch = globalThis.fetch;
let location;
let navigations;
let replacements;
let reloads;
let unsubscribe;

beforeEach(() => {
    location = new URL("http://localhost:5173/user/dashboard/discover?genre=2#books");
    navigations = [];
    replacements = [];
    reloads = 0;
    const browser = new EventTarget();
    browser.location = {
        get pathname() { return location.pathname; },
        get search() { return location.search; },
        get hash() { return location.hash; },
        get origin() { return location.origin; },
        replace(path) { replacements.push(path); location = new URL(path, location.origin); },
        reload() { reloads++; },
    };
    globalThis.window = browser;
    unsubscribe = installServerErrorRedirect((path, options) => {
        navigations.push({ path, options });
        location = new URL(path, location.origin);
    });
});

afterEach(() => {
    unsubscribe();
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    globalThis.fetch = originalFetch;
});

test("HTML error 500 redirects before JSON parsing and preserves the original route", async () => {
    const response = new Response("<html>Server error</html>", { status: 500 });
    globalThis.fetch = async () => response;
    await assert.rejects(apiFetch("http://localhost:5000/api/books"), { status: 500 });
    assert.equal(response.bodyUsed, false);
    assert.deepEqual(navigations, [{
        path: "/server-error",
        options: { replace: true, state: { from: "/user/dashboard/discover?genre=2#books" } },
    }]);
});

test("successful responses, authentication errors, and other non-500 statuses are preserved", async () => {
    for (const status of [200, 204, 400, 401, 403, 404, 409, 422, 502, 503]) {
        const response = new Response(null, { status });
        globalThis.fetch = async () => response;
        assert.equal(await apiFetch("http://localhost:5000/api/books"), response);
    }
    assert.deepEqual(navigations, []);
});

test("request URL, multipart body, headers, and abort signal are passed through", async () => {
    const body = new FormData();
    body.set("title", "Buku sekolah");
    const options = { method: "POST", headers: { Authorization: "Bearer test-token" }, body, signal: new AbortController().signal };
    const request = new Request("http://localhost:5000/api/books");
    globalThis.fetch = async (input, init) => {
        assert.equal(input, request);
        assert.equal(init, options);
        return new Response(null, { status: 201 });
    };
    assert.equal((await apiFetch(request, options)).status, 201);
});

test("network failures and aborted requests do not become HTTP 500 redirects", async () => {
    for (const error of [new TypeError("Failed to fetch"), new DOMException("Cancelled", "AbortError")]) {
        globalThis.fetch = async () => { throw error; };
        await assert.rejects(apiFetch("http://localhost:5000/api/books"), (actual) => actual === error);
    }
    assert.deepEqual(navigations, []);
});

test("late 500 responses do not interrupt a page the user has navigated to", async () => {
    let finish;
    globalThis.fetch = () => new Promise(resolve => { finish = resolve; });
    const pending = apiFetch("http://localhost:5000/api/books");
    location = new URL("/", location.origin);
    finish(new Response(null, { status: 500 }));
    await assert.rejects(pending, { status: 500 });
    assert.deepEqual(navigations, []);
});

test("simultaneous errors redirect once and do not loop on the error page", async () => {
    globalThis.fetch = async () => new Response(null, { status: 500 });
    const results = await Promise.allSettled([
        apiFetch("http://localhost:5000/api/books"),
        apiFetch("http://localhost:5000/api/genres"),
    ]);
    assert.ok(results.every(result => result.status === "rejected"));
    await assert.rejects(apiFetch("http://localhost:5000/api/books"), { status: 500 });
    assert.equal(navigations.length, 1);
});

test("unsubscribing removes the redirect handler", () => {
    unsubscribe();
    reportServerError(location.pathname + location.search + location.hash);
    assert.deepEqual(navigations, []);
});

test("retry reloads the original internal page with its search and hash", () => {
    location = new URL("/server-error", location.origin);
    retryFailedPage("/user/dashboard/discover?genre=2#books");
    assert.deepEqual(replacements, ["/user/dashboard/discover?genre=2#books"]);
    assert.equal(reloads, 0);
});

test("retry rejects external or malformed destinations and falls back to reload", () => {
    location = new URL("/server-error", location.origin);
    const invalidPaths = [undefined, "https://example.com", "//example.com", "/\\example.com", "javascript:alert(1)", "http://[", "/server-error?retry=1"];
    for (const path of invalidPaths) retryFailedPage(path);
    assert.deepEqual(replacements, []);
    assert.equal(reloads, invalidPaths.length);
});
