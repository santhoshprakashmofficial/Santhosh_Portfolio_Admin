const { config, mode, send } = require('./_lib');
const { channels } = require('./_inbox');

module.exports = async (req, res) => {
  const c = config();
  send(res, 200, {
    mode: mode(),
    passwordSet: Boolean(c.password),
    repo: c.repo || null,
    branch: c.branch,
    dir: c.dir || null,
    notify: channels()
  });
};
