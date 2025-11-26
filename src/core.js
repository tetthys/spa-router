// src/core.js
//
// Minimal DSL core compatible with spa-sync.

function emptyDsl() {
  return {
    navigation: undefined,
    view: undefined,
    payload: {},
    flash: {},
    meta: {},
  };
}

function setNavigation(dsl, nav) {
  return { ...dsl, navigation: nav };
}

function setView(dsl, key) {
  return {
    ...dsl,
    view: { key, props: {} },
  };
}

function mergeViewProps(dsl, props) {
  const prev = dsl.view || {};
  return {
    ...dsl,
    view: {
      key: prev.key,
      props: { ...(prev.props || {}), ...(props || {}) },
    },
  };
}

function mergePayload(dsl, obj) {
  return {
    ...dsl,
    payload: { ...(dsl.payload || {}), ...(obj || {}) },
  };
}

function mergeFlash(dsl, obj) {
  return {
    ...dsl,
    flash: { ...(dsl.flash || {}), ...(obj || {}) },
  };
}

function mergeMeta(dsl, obj) {
  return {
    ...dsl,
    meta: { ...(dsl.meta || {}), ...(obj || {}) },
  };
}

module.exports = {
  emptyDsl,
  setNavigation,
  setView,
  mergeViewProps,
  mergePayload,
  mergeFlash,
  mergeMeta,
};
