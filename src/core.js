// src/core.js
// -----------------------------------------------------------------------------
// Core structures for Spa Ecosystem DSL.
// This file contains the minimal, canonical DSL representation.
// -----------------------------------------------------------------------------

// Create base DSL object
function emptyDsl() {
  return {
    navigation: null, // { type, target, options }
    view: null, // { key, props, serverMode }
    payload: {}, // free-form data
    flash: {}, // ephemeral UI messages
    meta: {}, // system metadata
  };
}

// -----------------------------
// Navigation
// -----------------------------
function setNavigation(dsl, nav) {
  return { ...dsl, navigation: nav };
}

// -----------------------------
// View
// -----------------------------
function setView(dsl, key) {
  return {
    ...dsl,
    view: {
      key,
      props: {},
      serverMode: "none", // none | ifError | always
    },
  };
}

function mergeViewProps(dsl, props) {
  const view = dsl.view || { key: null, props: {}, serverMode: "none" };
  return {
    ...dsl,
    view: {
      ...view,
      props: { ...view.props, ...(props || {}) },
    },
  };
}

function setViewServerMode(dsl, mode) {
  const view = dsl.view || { key: null, props: {}, serverMode: "none" };
  return {
    ...dsl,
    view: {
      ...view,
      serverMode: mode,
    },
  };
}

// -----------------------------
// Generic merges (payload/flash/meta)
// -----------------------------
function mergePayload(dsl, obj) {
  return { ...dsl, payload: { ...dsl.payload, ...(obj || {}) } };
}

function mergeFlash(dsl, obj) {
  return { ...dsl, flash: { ...dsl.flash, ...(obj || {}) } };
}

function mergeMeta(dsl, obj) {
  return { ...dsl, meta: { ...dsl.meta, ...(obj || {}) } };
}

module.exports = {
  emptyDsl,
  setNavigation,
  setView,
  mergeViewProps,
  setViewServerMode,
  mergePayload,
  mergeFlash,
  mergeMeta,
};
