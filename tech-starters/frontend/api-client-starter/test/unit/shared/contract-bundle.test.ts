import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { bundleContract } from '../../../shared/contract-bundle.ts';

const CONTRACT = fileURLToPath(new URL('contract/api-definition.yaml', import.meta.url));

test('a path the contract takes from another file reaches the generator inline, with no schema of its own', async () => {
  // When
  const contract = await bundleContract(CONTRACT);

  // Then
  expect(contract).toMatchObject({
    paths: { '/api/cellars': { get: { operationId: 'findCellars' } } },
    components: { schemas: { CellarsResponse: { type: 'object' } } },
  });
  expect(Object.keys((contract.components as { schemas: object }).schemas)).toEqual(['CellarsResponse']);
});

test('a reference to a file that does not exist fails the bundle, naming the contract', async () => {
  // Given
  const contract = fileURLToPath(new URL('contract/broken-reference.yaml', import.meta.url));

  // When & Then
  await expect(bundleContract(contract)).rejects.toThrow(/broken-reference\.yaml.*domains\/missing\.yaml/);
});

test('a reference to a part of a file that does not exist fails the bundle, naming the contract', async () => {
  // Given
  const contract = fileURLToPath(new URL('contract/broken-pointer.yaml', import.meta.url));

  // When & Then
  await expect(bundleContract(contract)).rejects.toThrow(/broken-pointer\.yaml/);
});
