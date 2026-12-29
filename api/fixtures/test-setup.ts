/** Test setup for API tests. UI tests extend it to create their data through the API. */
import { expect as baseExpect, test as base } from '@playwright/test';
import { ApiClient, type ApiResponse } from '../../core/api-client';
import { Contract, CONTRACT_ATTACHMENT, ContractRecorder } from '../../core/contract';
import {
  adminCredentials,
  type Environment,
  type EnvName,
  loadEnvironment,
  selectedEnvName,
} from '../../core/environment';
import { buildAddress, buildCustomer } from '../../test-data/factories';
import type { Address, CustomerPayload, Product, User } from '../schemas/toolshop';
import { ToolshopApi } from '../services/toolshop-api';

const TOKEN_SAFETY_MARGIN_MS = 60_000;

/** Playwright's expect with one addition: a wrong status also shows what the shop answered. */
export const expect = baseExpect.extend({
  toHaveStatus(response: ApiResponse, expected: number) {
    return {
      name: 'toHaveStatus',
      pass: response.status === expected,
      message: () => `Expected ${this.isNot ? 'not ' : ''}${expected}, got ${response.describe()}`,
    };
  },
});

/** A customer created for one test, already logged in. */
export interface Customer {
  id: string;
  profile: CustomerPayload;
  token: string;
  api: ToolshopApi;
}

export interface ApiOptions {
  /** TEST_ENV by default. Pin tests to one environment with `test.use({ envName: 'training' })`. */
  envName: EnvName;
}

export interface ApiFixtures {
  env: Environment;
  /** Compares every API call of the test with the specification of the environment. */
  contract: ContractRecorder | undefined;
  /** All services, called as a guest. */
  api: ToolshopApi;
  /** All services, called as the admin. */
  adminApi: ToolshopApi;
  /** Registers customers and deletes them after the test. */
  registerCustomer: (payload: CustomerPayload) => Promise<User>;
  /** A new customer for this test only, registered and logged in through the API. */
  customer: Customer;
  /** A regular product: in stock, not a rental and without a location discount. */
  product: Product;
  /** An empty cart, deleted after the test. */
  cartId: string;
  /** A generated postcode with the street, city and state that the shop expects for it. */
  billingAddress: Address;
}

interface WorkerFixtures {
  /** Admin token per environment, so a run does not log in for every test. */
  adminTokens: Map<EnvName, { token: string; validUntil: number }>;
}

export const test = base.extend<ApiOptions & ApiFixtures, WorkerFixtures>({
  envName: [selectedEnvName(), { option: true }],

  adminTokens: [async ({}, use) => use(new Map()), { scope: 'worker' }],

  env: async ({ envName }, use) => {
    await use(loadEnvironment(envName));
  },

  contract: async ({ env }, use, testInfo) => {
    const recorder = env.apiSpec
      ? new ContractRecorder(Contract.load(env.apiSpec.file))
      : undefined;
    await use(recorder);
    if (recorder) {
      await testInfo.attach(CONTRACT_ATTACHMENT, {
        body: JSON.stringify(recorder.result, null, 2),
        contentType: 'application/json',
      });
    }
  },

  api: async ({ playwright, env, contract }, use) => {
    const context = await playwright.request.newContext();
    await use(new ToolshopApi(new ApiClient(context, env.apiUrl, contract)));
    await context.dispose();
  },

  adminApi: async ({ api, env, adminTokens }, use) => {
    let session = adminTokens.get(env.name);
    if (!session || Date.now() >= session.validUntil) {
      const { email, password } = adminCredentials();
      const issued = (await api.users.login(email, password)).expectStatus(200).body;
      session = {
        token: issued.access_token,
        validUntil: Date.now() + issued.expires_in * 1000 - TOKEN_SAFETY_MARGIN_MS,
      };
      adminTokens.set(env.name, session);
    }
    await use(api.withToken(session.token));
  },

  registerCustomer: async ({ api, adminApi }, use) => {
    const created: User[] = [];

    await use(async (payload) => {
      const user = (await api.users.register(payload)).expectStatus(201).body;
      created.push(user);
      return user;
    });

    for (const user of created) {
      // 409: the shop keeps customers who have orders. The demo site resets its data regularly.
      const { status } = await adminApi.users.delete(user.id);
      expect([204, 409], `Delete customer ${user.id}`).toContain(status);
    }
  },

  customer: async ({ api, registerCustomer }, use) => {
    const profile = buildCustomer();
    const customer = await test.step('Create a customer and log in', async () => {
      const { id } = await registerCustomer(profile);
      const login = await api.users.login(profile.email, profile.password);
      const token = login.expectStatus(200).body.access_token;
      return { id, profile, token, api: api.withToken(token) };
    });
    await use(customer);
  },

  product: async ({ api }, use) => {
    const response = await api.products.list({ sort: 'name,asc' });
    const { data } = response.expectStatus(200).body;
    const product = data.find(
      (item) => item.in_stock && !item.is_rental && !item.is_location_offer,
    );
    if (!product) throw new Error('No regular product in stock on the first page of the catalog');
    await use(product);
  },

  cartId: async ({ api }, use) => {
    const { id } = (await api.carts.create()).expectStatus(201).body;
    await use(id);
    await api.carts.delete(id);
  },

  billingAddress: async ({ api }, use) => {
    const { country, postal_code } = buildAddress();
    const response = await api.system.postcodeLookup(country, postal_code);
    await use({ ...response.expectStatus(200).body, postal_code });
  },
});
