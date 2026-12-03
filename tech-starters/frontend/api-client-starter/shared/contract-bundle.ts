import { bundle, createConfig } from '@redocly/openapi-core';

/**
 * The contract as one document. Hey API's own bundler adds an `unknown` type per path taken from another file:
 * hey-api/hey-api#4216 and #4502.
 */
export async function bundleContract(path: string): Promise<Record<string, unknown>> {
  const { bundle: contract, problems } = await bundle({ ref: path, config: await createConfig({}) });

  if (problems.length > 0) {
    throw new Error(`The contract ${path} does not bundle: ${problems.map(({ message }) => message).join('; ')}`);
  }

  return contract.parsed as Record<string, unknown>;
}
