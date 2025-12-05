# `@tetthys/spa-router`

Chainable route-builder for the Spa Ecosystem DSL.

This package helps you build `spa.route`-style packets (navigation + view + data)
and optionally send them to the client over a Socket.io-like connection.

It is a small, framework-agnostic helper that sits on top of the
[`Spa-Ecosystem-DSL`](https://github.com/tetthys/Spa-Ecosystem-DSL) spec.

---

## Installation

```bash
npm install @tetthys/spa-router
# or
yarn add @tetthys/spa-router
# or
pnpm add @tetthys/spa-router
````

---

## Concept

The Spa Ecosystem DSL uses a normalized route packet that looks like this:

```ts
type Navigation =
  | { type: "route"; target: string; options?: Record<string, any> }
  | { type: "redirect"; target: string; options?: Record<string, any> }
  | { type: "back"; target: null; options?: Record<string, any> }
  | null;

type View =
  | {
      key: string;
      props?: Record<string, any>;
      serverMode?: "none" | "ifError" | "always";
    }
  | null;

type SpaRoutePacket = {
  navigation: Navigation;
  view: View;
  payload: Record<string, any>;
  flash: Record<string, any>;
  meta: Record<string, any>;
};
```

`@tetthys/spa-router` gives you a **fluent builder** to create this structure:

```js
const { createSpaRouter } = require("@tetthys/spa-router");

createSpaRouter(socket)
  .to("dashboard")              // navigation
  .view("DashboardView")        // view
  .with({ stats })              // payload
  .flashInfo("Welcome back")    // flash
  .metaStatus(200)              // meta
  .send();                      // emit "spa:route"
```

You can also build the packet without sending it, and pass it to your own transport.

---

## Quick start

### 1. Basic redirect with flash

```js
const { createSpaRouter } = require("@tetthys/spa-router");

function handleUserCreated(socket, user) {
  createSpaRouter(socket)
    .redirectWithFlash("users.show", { message: "User created." })
    .metaStatus(201)
    .send();
}
```

This produces a packet like:

```jsonc
{
  "navigation": { "type": "redirect", "target": "users.show", "options": {} },
  "view": null,
  "payload": {},
  "flash": { "message": "User created." },
  "meta": { "status": 201 }
}
```

and sends it to the client as:

```js
socket.emit("spa:route", packet);
```

---

### 2. Route + view + props in one go

```js
const { createSpaRouter } = require("@tetthys/spa-router");

function handleUserShow(socket, user) {
  createSpaRouter(socket)
    .routeWithView(
      "users.show",
      "UserShowView",
      { userId: user.id, name: user.name }, // view props
      { replace: true },                    // navigation options (history.replace, etc.)
      "ifError"                             // serverMode
    )
    .with({ user })                         // payload
    .flashSuccess("User loaded.")
    .send();
}
```

---

### 3. Build without sending

```js
const { createSpaRouter } = require("@tetthys/spa-router");

function buildPacketForQueue() {
  const router = createSpaRouter(); // no socket

  const packet = router
    .route("reports.index", { from: "2025-01-01", to: "2025-01-31" })
    .flashInfo("Showing January reports.")
    .metaTag("reports")
    .metaStatus(200)
    .build(); // <- SpaRoutePacket

  return packet;
}

// later: your own transport
// someSocket.emit("spa:route", packet);
```

When `createSpaRouter` is created without a socket, `.send()` becomes a no-op, but
`.build()` still returns the DSL packet.

---

## API overview

### `createSpaRouter(socket?)`

```ts
function createSpaRouter(socket?: { emit: (event: string, payload: any) => void }): Router;
```

* `socket` is optional. If provided, `send()` will call `socket.emit("spa:route", dsl)`.
* If omitted, you can still chain everything and then call `build()`.

```js
const { createSpaRouter } = require("@tetthys/spa-router");
const router = createSpaRouter(socket); // or createSpaRouter();
```

The returned `router` exposes a fluent API:

---

## Navigation primitives

These set the `navigation` field of the DSL.

### `.to(routeKey, options?)`

Navigate to a route:

```js
router.to("dashboard", { replace: true });
```

Result:

```jsonc
"navigation": { "type": "route", "target": "dashboard", "options": { "replace": true } }
```

### `.redirect(routeKey, options?)`

Redirect to another route (usually an immediate navigation):

```js
router.redirect("login", { replace: true });
```

Result:

```jsonc
"navigation": { "type": "redirect", "target": "login", "options": { "replace": true } }
```

### `.back(options?)`

Go back in history:

```js
router.back({ steps: 1 });
```

Result:

```jsonc
"navigation": { "type": "back", "target": null, "options": { "steps": 1 } }
```

---

## View primitives

These control the `view` block of the packet.

### `.view(key)`

Set the view key:

```js
router.view("UserShowView");
```

This resets the view to:

```jsonc
"view": {
  "key": "UserShowView",
  "props": {},
  "serverMode": "none"
}
```

### `.withProps(props)`

Merge view props:

```js
router
  .view("UserShowView")
  .withProps({ userId: 123 })
  .withProps({ tab: "profile" });
```

Result:

```jsonc
"view": {
  "key": "UserShowView",
  "props": { "userId": 123, "tab": "profile" },
  "serverMode": "none"
}
```

### `.withServer(mode = "ifError")`

Configure how the client should talk to the server for the view:

* `"none"`: client uses current client-side state only
* `"ifError"`: client fetches from server when there is an error (e.g. validation)
* `"always"`: client always fetches fresh data from server for this view

Example:

```js
router
  .view("UserEditView")
  .withServer("always");
```

---

## Data primitives

These control `payload`, `flash`, and `meta`.

### `.with(data)`

Merge into `payload`:

```js
router.with({ user }).with({ errors });
```

Result:

```jsonc
"payload": {
  "user": { /* ... */ },
  "errors": { /* ... */ }
}
```

### `.withFlash(data)`

Merge into `flash`:

```js
router.withFlash({ message: "Saved." });
```

`flash` is usually used for ephemeral UI messages (toasts, banners, etc.).

### `.withMeta(data)`

Merge into `meta`:

```js
router.withMeta({ status: 201, requestId: "req-123" });
```

`meta` is intended for system-level metadata (status codes, IDs, timings, etc.).

---

## Convenience helpers

These helpers combine multiple primitives into one call.

### `.route(routeKey, payload = {}, options = {})`

Shortcut for:

```js
router.to(routeKey, options).with(payload);
```

Example:

```js
router.route("profile.show", { userId: 123 });
```

---

### `.routeWithView(routeKey, viewKey, props = {}, options = {}, serverMode = "none")`

All-in-one router + view configuration:

```js
router.routeWithView(
  "users.show",      // routeKey
  "UserShowView",    // viewKey
  { userId: 123 },   // view props
  { replace: true }, // navigation options
  "ifError"          // serverMode
);
```

Equivalent to:

```js
router
  .to("users.show", { replace: true })
  .view("UserShowView")
  .withProps({ userId: 123 })
  .withServer("ifError");
```

---

### `.show(viewKey, props = {}, serverMode = "none")`

Use only a view (no navigation change):

```js
router.show("UserModalView", { userId: 123 }, "none");
```

Equivalent to:

```js
router
  .view("UserModalView")
  .withProps({ userId: 123 })
  .withServer("none");
```

Useful for in-place updates (modals, partials, overlays) without changing route.

---

### `.backWithFlash(flashData = {}, options = {})`

Go back and show a flash message:

```js
router.backWithFlash(
  { message: "Something went wrong.", type: "error" },
  { steps: 1 }
);
```

Equivalent to:

```js
router
  .back({ steps: 1 })
  .withFlash({ message: "Something went wrong.", type: "error" });
```

---

### `.redirectWithFlash(routeKey, flashData = {}, options = {})`

Redirect and show a flash message:

```js
router.redirectWithFlash(
  "login",
  { message: "Please log in first.", type: "warning" },
  { replace: true }
);
```

---

## Flash helpers

Quick helpers for common flash patterns. They all merge into `flash`.

### `.flashSuccess(message, extra = {})`

```js
router.flashSuccess("Saved successfully.");
// -> flash: { type: "success", message: "Saved successfully." }
```

### `.flashError(message, extra = {})`

```js
router.flashError("Failed to save.", { code: "SAVE_ERROR" });
```

### `.flashInfo(message, extra = {})`

```js
router.flashInfo("You have new reports.");
```

### `.flashWarning(message, extra = {})`

```js
router.flashWarning("This action is irreversible.");
```

---

## Meta helpers

### `.metaStatus(status)`

Shortcut to set `meta.status`:

```js
router.metaStatus(404);
// -> meta: { status: 404 }
```

### `.metaTag(tag)`

Append a tag to `meta.tags` (array):

```js
router.metaTag("users").metaTag("reports");
```

Result:

```jsonc
"meta": {
  "tags": ["users", "reports"]
}
```

---

## Output

### `.send()`

If a `socket` was passed to `createSpaRouter`, `send()` will emit:

```js
socket.emit("spa:route", dsl);
```

If no `socket` was provided, `send()` does nothing.

```js
createSpaRouter(socket)
  .route("dashboard")
  .flashSuccess("Welcome!")
  .send();
```

### `.build()`

Return the underlying DSL object:

```js
const packet = createSpaRouter()
  .route("dashboard", { stats })
  .flashInfo("Welcome back.")
  .build();

console.log(packet);
/*
{
  navigation: { type: "route", target: "dashboard", options: {} },
  view: null,
  payload: { stats: ... },
  flash: { message: "Welcome back.", type: "info" },
  meta: {}
}
*/
```

Use this when you want to send the packet using your own transport or queue.

---

## Low-level core helpers

If you need to work directly with the DSL without the fluent builder, you can
import the core helpers:

```js
const {
  emptyDsl,
  setNavigation,
  setView,
  setViewServerMode,
  mergeViewProps,
  mergePayload,
  mergeFlash,
  mergeMeta,
} = require("@tetthys/spa-router");

// Example:
let dsl = emptyDsl();
dsl = setNavigation(dsl, { type: "route", target: "home", options: {} });
dsl = setView(dsl, "HomeView");
dsl = mergePayload(dsl, { user });
```

For most applications, `createSpaRouter` is the recommended entry point.

---

## License

MIT