const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Decentrawood API',
    version: '1.0.0',
    description: 'API documentation for Decentrawood music backend',
  },
  servers: [{ url: 'http://localhost:4000/api' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      UserPublic: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          email: { type: 'string' },
          displayName: { type: 'string' },
          roles: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
  paths: {
    '/auth/register': {
      post: {
        summary: 'Register',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object' } } } },
        responses: { '201': { description: 'Created' } },
      },
    },
    '/auth/login': {
      post: { summary: 'Login', responses: { '200': { description: 'OK' } } },
    },
  },
};

export default swaggerSpec;
