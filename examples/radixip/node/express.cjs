const express = require('express');
const { RadixPolicy } = require('radixip');

const app = express();
const policy = RadixPolicy.fromYaml('policy.yaml');

app.get('/hello', (req, res) => {
  let result;
  try {
    result = policy.checkRequest(req.ip, req.method, req.path);
  } catch {
    return res.status(400).json({ decision: 'bad_request' });
  }

  switch (result.decision) {
    case 'allow':
      return res.send('hello\n');
    case 'limit':
      return res.status(429).set('Retry-After', String(result.retryAfterSeconds)).json(result);
    case 'block':
    case 'auto_ban':
      return res.status(403).json(result);
    default:
      return res.status(400).json(result);
  }
});

app.listen(8080, '127.0.0.1');
