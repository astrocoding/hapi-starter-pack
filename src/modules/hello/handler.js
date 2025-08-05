exports.sayHello = async (request, h) => {
  return h.response({ message: `Hello, ${request.query.name || 'World'}!` });
};
