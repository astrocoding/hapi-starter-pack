const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'modules-loader',
  version: '1.0.0',
  register: async function (server) {
    const basePath = __dirname;
    const modules = fs.readdirSync(basePath).filter((item) =>
      fs.statSync(path.join(basePath, item)).isDirectory()
    );

    for (const name of modules) {
      const routePath = path.join(basePath, name, 'routes.js');
      if (fs.existsSync(routePath)) {
        const routes = require(routePath);
        server.route(routes);
        console.log(`Module loaded: ${name}`);
      }
    }
  }
};