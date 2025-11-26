// src/builder.js
//
// Laravel-like chainable router builder for spa-sync actions.

const {
  emptyDsl,
  setNavigation,
  setView,
  mergeViewProps,
  mergePayload,
  mergeFlash,
  mergeMeta,
} = require("./core");

function createSpaRouter(socket) {
  let dsl = emptyDsl();

  const api = {
    // --------------------------
    // route / redirect / back
    // --------------------------
    to(routeKey) {
      dsl = setNavigation(dsl, {
        action: "redirect",
        target: routeKey,
      });
      return api;
    },

    redirect() {
      return api;
    },

    back() {
      dsl = setNavigation(dsl, {
        action: "back",
      });
      return api;
    },

    // --------------------------
    // view()
    // --------------------------
    view(viewKey) {
      dsl = setView(dsl, viewKey);
      return api;
    },

    withViewProps(props) {
      dsl = mergeViewProps(dsl, props);
      return api;
    },

    // --------------------------
    // payload / flash / meta
    // --------------------------
    with(obj) {
      dsl = mergePayload(dsl, obj);
      return api;
    },

    withFlash(obj) {
      dsl = mergeFlash(dsl, obj);
      return api;
    },

    withMeta(obj) {
      dsl = mergeMeta(dsl, obj);
      return api;
    },

    // --------------------------
    // send
    // --------------------------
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

module.exports = {
  createSpaRouter,
};
