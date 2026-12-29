import { expect, test as setup } from '../api/fixtures/test-setup';

setup('UI is up', async ({ request, env }) => {
  // Several tries, so one lost request does not stop the whole run.
  await expect(async () => {
    const response = await request.get(env.uiUrl, { timeout: 10_000 });
    expect(response.status(), `${env.name} UI at ${env.uiUrl}`).toBe(200);
  }).toPass({ timeout: 30_000 });
});
