/** Pengacak dengan benih tetap agar hasil build selalu sama. */
export function pengacak(benih: number): () => number {
  let s = benih;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
