// src/builder.js
// -----------------------------------------------------------------------------
// High-level chainable DSL builder for SPA ecosystem.
// Includes both primitive and convenience methods.
// -----------------------------------------------------------------------------

const {
  emptyDsl,
  setNavigation,
  setView,
  setViewServerMode,
  mergeViewProps,
  mergePayload,
  mergeFlash,
  mergeMeta,
} = require("./core");

function createSpaRouter(socket) {
  let dsl = emptyDsl();

  const api = {
    // =========================================================================
    // PRIMITIVE NAVIGATION
    // =========================================================================

    to(routeKey, options = {}) {
      dsl = setNavigation(dsl, {
        type: "route",
        target: routeKey,
        options: options || {},
      });
      return api;
    },

    redirect(routeKey, options = {}) {
      dsl = setNavigation(dsl, {
        type: "redirect",
        target: routeKey,
        options: options || {},
      });
      return api;
    },

    back(options = {}) {
      dsl = setNavigation(dsl, {
        type: "back",
        target: null,
        options,
      });
      return api;
    },

    // =========================================================================
    // PRIMITIVE VIEW
    // =========================================================================

    view(key) {
      dsl = setView(dsl, key);
      return api;
    },

    withProps(props) {
      dsl = mergeViewProps(dsl, props);
      return api;
    },

    withServer(mode = "ifError") {
      dsl = setViewServerMode(dsl, mode);
      return api;
    },

    // =========================================================================
    // PRIMITIVE DATA (payload, flash, meta)
    // =========================================================================

    with(data) {
      dsl = mergePayload(dsl, data);
      return api;
    },

    withFlash(data) {
      dsl = mergeFlash(dsl, data);
      return api;
    },

    withMeta(data) {
      dsl = mergeMeta(dsl, data);
      return api;
    },

    // =========================================================================
    // CONVENIENCE HELPERS (sugar)
    // =========================================================================

    route(routeKey, payload = {}, options = {}) {
      return api.to(routeKey, options).with(payload);
    },

    routeWithView(
      routeKey,
      viewKey,
      props = {},
      options = {},
      serverMode = "none"
    ) {
      dsl = setNavigation(dsl, {
        type: "route",
        target: routeKey,
        options,
      });
      dsl = setView(dsl, viewKey);
      dsl = mergeViewProps(dsl, props);
      dsl = setViewServerMode(dsl, serverMode);
      return api;
    },

    show(viewKey, props = {}, serverMode = "none") {
      dsl = setView(dsl, viewKey);
      dsl = mergeViewProps(dsl, props);
      dsl = setViewServerMode(dsl, serverMode);
      return api;
    },

    backWithFlash(flashData = {}, options = {}) {
      dsl = setNavigation(dsl, {
        type: "back",
        target: null,
        options,
      });
      dsl = mergeFlash(dsl, flashData);
      return api;
    },

    redirectWithFlash(routeKey, flashData = {}, options = {}) {
      dsl = setNavigation(dsl, {
        type: "redirect",
        target: routeKey,
        options,
      });
      dsl = mergeFlash(dsl, flashData);
      return api;
    },

    // -------------------------
    // Flash helpers
    // -------------------------
    flashSuccess(message, extra = {}) {
      dsl = mergeFlash(dsl, { type: "success", message, ...extra });
      return api;
    },

    flashError(message, extra = {}) {
      dsl = mergeFlash(dsl, { type: "error", message, ...extra });
      return api;
    },

    flashInfo(message, extra = {}) {
      dsl = mergeFlash(dsl, { type: "info", message, ...extra });
      return api;
    },

    flashWarning(message, extra = {}) {
      dsl = mergeFlash(dsl, { type: "warning", message, ...extra });
      return api;
    },

    // -------------------------
    // Meta helpers
    // -------------------------
    metaStatus(status) {
      dsl = mergeMeta(dsl, { status });
      return api;
    },

    metaTag(tag) {
      const prev = dsl.meta || {};
      const tags = Array.isArray(prev.tags) ? prev.tags : [];
      dsl = mergeMeta(dsl, { tags: [...tags, tag] });
      return api;
    },

    // =========================================================================
    // OUTPUT
    // =========================================================================

    send() {
      if (!socket) return;
      socket.emit("spa:route", dsl);
    },

    build() {
      return dsl;
    },
  };

  return api;
}

module.exports = { createSpaRouter };
