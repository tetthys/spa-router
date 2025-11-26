const { createSpaRouter } = require("./builder");

function spaRouter(ctx) {
  return createSpaRouter(ctx.socket);
}

module.exports = {
  spaRouter,
  createSpaRouter,
};
