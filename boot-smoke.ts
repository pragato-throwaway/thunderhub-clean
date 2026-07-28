process.env.NODE_ENV = 'production';
process.env.DB_TYPE = 'sqlite';
process.env.DB_SQLITE_PATH = '/tmp/boot/test.db';
process.env.DISABLE_ALL_SUBS = 'true';
process.env.DISABLE_HEALTHCHECK_PINGS = 'true';
process.env.DISABLE_BALANCE_PUSHES = 'true';
process.env.LOG_LEVEL = 'error';

import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/server/app.module';

(async () => {
  const app = await NestFactory.create(AppModule, { logger: false });
  await app.init();
  console.log('booted ok');
  const request = require('supertest');
  const res = await request(app.getHttpServer()).get('/api/config');
  console.log('config', res.status, JSON.stringify(res.body));
  const gql = await request(app.getHttpServer()).post('/graphql').send({ query: '{ public { id get_session_info { loggedIn } } }' });
  console.log('gql', gql.status, JSON.stringify(gql.body));
  await app.close();
  process.exit(0);
})().catch(e => { console.error('ERR', e); process.exit(1); });
