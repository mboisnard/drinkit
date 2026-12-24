import { readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { aromaGroups, foodGroups } from '../../app/config/taste.ts';

const ICONS = new URL('../../app/assets/icons/', import.meta.url);

function iconsOf(kind: string): string[] {
  return readdirSync(ICONS).filter((name) => name.startsWith(`${kind}-`)).map((name) => name.replace(/^[a-z]+-|\.svg$/g, ''));
}

it('names nuts and stone fruit among the aromas', () => {
  // When & Then
  expect(aromaGroups).toEqual(expect.arrayContaining(['nutty', 'stone-fruit']));
});

it('names white meat and game among the dishes', () => {
  // When & Then
  expect(foodGroups).toEqual(expect.arrayContaining(['game', 'white-meat']));
});

it('names each aroma and food icon by a group, and no group without its icon', () => {
  // When & Then
  expect([...aromaGroups].sort()).toEqual(iconsOf('aroma').sort());
  expect([...foodGroups].sort()).toEqual(iconsOf('food').sort());
});
