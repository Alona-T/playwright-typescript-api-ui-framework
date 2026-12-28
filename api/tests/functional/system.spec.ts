import { test } from '../../fixtures/test-setup';
import { Status } from '../../schemas/toolshop';

test.describe('System', { tag: '@smoke' }, () => {
  test('selected environment is up', async ({ api }) => {
    (await api.system.status()).expectStatus(200).as(Status);
  });

  test.describe('pinned to training, whatever TEST_ENV says', () => {
    test.use({ envName: 'training' });

    test('training environment is up', async ({ api }) => {
      (await api.system.status()).expectStatus(200).as(Status);
    });
  });
});
