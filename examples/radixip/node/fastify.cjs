'use strict';

const path = require('path');

const configPath = configIdx !== -1 ? args[configIdx + 1] : path.join(process.cwd(), 'config', 'radixip.yaml');

const { RadixPolicy } = require('radixip');
const { radixipFastify } = require('radixip/middleware');

const policy = RadixPolicy.fromYaml(configPath);

const Fastify = require('fastify');
const fastifyApp = Fastify({ logger: false, trustProxy: true });

// Register RadixIP as a global preHandler hook.
fastifyApp.addHook('preHandler', radixipFastify({ policy }));

fastifyApp.get('/health', async () => ({ ok: true }));
fastifyApp.get('/api/v1/public', async () => ({ framework: 'fastify', route: 'public' }));
fastifyApp.get('/api/v1/auth', async () => ({ framework: 'fastify', route: 'auth-get' }));
fastifyApp.post('/api/v1/auth', async () => ({ framework: 'fastify', route: 'auth-post' }));

fastifyApp.listen({ port: 8092, host: '0.0.0.0' }, (err) => {
  if (err) { console.error(err); process.exit(1); }
  console.log('🔵 Fastify listening on :8092');
});

// ---------------------------------------------------------------------------
// Graceful shutdown
// ---------------------------------------------------------------------------
process.on('SIGTERM', () => {
  console.log('[radixip] Received SIGTERM, shutting down...');
  fastifyApp.close(() => {
    console.log('[radixip] Fastify closed.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('[radixip] Received SIGINT, shutting down...');
  fastifyApp.close(() => {
    process.exit(0);
  });
});
