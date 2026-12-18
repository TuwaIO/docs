import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Local helper so @tuwaio/docs-ui does not depend on @tuwaio/nova-core at runtime
// (Nova Core is only inlined into index.css at build time).
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
