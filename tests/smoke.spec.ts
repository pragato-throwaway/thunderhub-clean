import 'reflect-metadata';

describe('boot', () => {
  it('boots', async () => {
    process.env.NODE_ENV = 'production';
    process.env.DB_TYPE = 'sqlite';
    process.env.DB_SQLITE_PATH = '/tmp/boot/test2.db';
    process.env.DISABLE_ALL_SUBS = 'true';
    const { NestFactory } = await import('@nestjs/core');
    const { AppModule } = await import('../src/server/app.module');
    const app = await NestFactory.create(AppModule as any, { logger: false });
    await app.init();
    const request = (await import('supertest')).default;
    const res = await request(app.getHttpServer()).get('/api/config');
    console.log('config', res.status, JSON.stringify(res.body));
    const gql = await request(app.getHttpServer())
      .post('/graphql')
      .send({ query: '{ public { id get_session_info { loggedIn } } }' });
    console.log('gql', gql.status, JSON.stringify(gql.body));
    await app.close();
    expect(res.status).toBe(200);
  }, 120000);
});
