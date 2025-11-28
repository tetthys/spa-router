// src/index.js
// -----------------------------------------------------------------------------
// Public API export for the spa-router package.
// -----------------------------------------------------------------------------

const { createSpaRouter } = require("./builder");
const core = require("./core");

module.exports = {
  createSpaRouter,
  ...core,
};
