function assertRng(rng: () => number): void {
  if (typeof rng !== 'function') {
    throw new TypeError(
      'rng must be a function returning numbers in [0, 1), received: ' +
        String(rng),
    );
  }
}

/**
 * Creates a deterministic Mulberry32 PRNG. The seed is normalized to a
 * 32-bit unsigned integer, so zero, negative, and large seeds are all
 * handled consistently. Each call returns a number in [0, 1).
 */
export function createRng(seed: number): () => number {
  if (!Number.isFinite(seed)) {
    throw new RangeError(`Seed must be a finite number, received: ${seed}`);
  }

  let state = seed >>> 0;

  return (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Returns an integer in the inclusive range [min, max]. */
export function randomInt(
  rng: () => number,
  min: number,
  max: number,
): number {
  assertRng(rng);
  if (!Number.isInteger(min)) {
    throw new RangeError(`randomInt min must be an integer, received: ${min}`);
  }
  if (!Number.isInteger(max)) {
    throw new RangeError(`randomInt max must be an integer, received: ${max}`);
  }
  if (min > max) {
    throw new RangeError(
      `randomInt min must be less than or equal to max, received min: ${min}, max: ${max}`,
    );
  }

  const roll = rng();
  if (!Number.isFinite(roll) || roll < 0 || roll >= 1) {
    throw new RangeError(
      `rng() must return a finite number in [0, 1), received: ${roll}`,
    );
  }

  return min + Math.floor(roll * (max - min + 1));
}

/** Returns a shuffled copy of `array` using the Fisher–Yates algorithm. */
export function shuffleArray<T>(
  rng: () => number,
  array: readonly T[],
): T[] {
  assertRng(rng);
  if (!Array.isArray(array)) {
    throw new TypeError(
      'shuffleArray array must be an array, received: ' + String(array),
    );
  }

  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(rng, 0, i);
    const temp = result[i] as T;
    result[i] = result[j] as T;
    result[j] = temp;
  }
  return result;
}
