import express from 'express';
import serverless from 'serverless-http';
import apiApp from '../../server/src/index.js';

const wrapper = express();

wrapper.use((req, _res, next) => {
  const fnPrefix = '/.netlify/functions/api';
  if (req.url.startsWith(fnPrefix)) {
    const rest = req.url.slice(fnPrefix.length);
    req.url = rest.startsWith('/api') ? rest : `/api${rest.startsWith('/') ? rest : `/${rest}`}`;
  } else if (!req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? req.url : `/${req.url}`}`;
  }
  next();
});

wrapper.use(apiApp);

export const handler = serverless(wrapper);
