import { Contract, SPEC_CHANGES_ATTACHMENT } from '../core/contract';
import { compareSpecs } from '../core/contract-diff';
import { expect, test as setup } from '../api/fixtures/test-setup';

setup('API is up', async ({ request, env }) => {
  // Several tries, so one lost request does not stop the whole run.
  await expect(async () => {
    const response = await request.get(`${env.apiUrl}/status`, { timeout: 10_000 });
    expect(response.status(), `${env.name} API at ${env.apiUrl}`).toBe(200);
  }).toPass({ timeout: 30_000 });
});

/** Only reports: the contract reporter prints the changes at the end of the run. */
setup('Published specification is compared with the saved copy', async ({ request, env }) => {
  setup.skip(!env.apiSpec, 'This environment has no saved specification');
  const { file, url } = env.apiSpec!;

  const changes = await request
    .get(url, { timeout: 15_000 })
    .then(async (response) => {
      if (!response.ok()) throw new Error(`status ${response.status()}`);
      return compareSpecs(Contract.load(file).spec, (await response.json()) as object);
    })
    // The tests can run without it, so a failed download does not stop them.
    .catch((error: Error) => [`not compared, ${url} could not be read: ${error.message}`]);

  await setup.info().attach(SPEC_CHANGES_ATTACHMENT, {
    body: JSON.stringify(changes, null, 2),
    contentType: 'application/json',
  });
});
