import path from 'node:path';
import { config } from 'dotenv';
import { environments } from '../config/environments';

config({ path: path.join(__dirname, '..', '.env'), quiet: true });

export type EnvName = keyof typeof environments;

export interface Environment {
  name: EnvName;
  uiUrl: string;
  apiUrl: string;
  /** OpenAPI specification: the saved copy and where it is published. Without it, no contract check. */
  apiSpec?: { file: string; url: string };
}

export interface Credentials {
  email: string;
  password: string;
}

/** The environment of the run: TEST_ENV, or qa when it is not set. */
export function selectedEnvName(): EnvName {
  // `||` on purpose: CI passes unset variables as empty strings.
  const name = (process.env.TEST_ENV || 'qa').trim().toLowerCase();
  if (!isEnvName(name)) {
    const known = Object.keys(environments).join(', ');
    throw new Error(`Unknown TEST_ENV '${name}'. Use one of: ${known}`);
  }
  return name;
}

export function loadEnvironment(name: EnvName): Environment {
  return { name, ...environments[name] };
}

export function adminCredentials(): Credentials {
  return { email: secret('TOOLSHOP_ADMIN_EMAIL'), password: secret('TOOLSHOP_ADMIN_PASSWORD') };
}

function isEnvName(name: string): name is EnvName {
  return Object.hasOwn(environments, name);
}

function secret(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Copy .env.example to .env, or add it as a GitHub secret on CI.`,
    );
  }
  return value;
}
