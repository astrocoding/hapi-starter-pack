const handler = require('./handler');
const validator = require('./validator');

module.exports = [
  {
    method: 'GET',
    path: '/hello',
    handler: handler.sayHello,
    options: {
      validate: validator.sayHelloSchema,
      tags: ['api'],
      description: 'Say Hello API'
    }
  }
];