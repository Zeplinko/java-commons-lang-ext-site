/**
 * The types Home's "What's inside" lists, each linking to its guide. `type` is
 * the type's place in the API reference (package/Type), from which the
 * Preview badges come once the API data exists, so they are never typed here.
 */
export interface InsideItem {
  name: string; // as shown, with its type parameters
  type: string; // package/Type in the API reference
  guide: string;
  text: string;
}

export const WHATS_INSIDE: InsideItem[] = [
  {
    name: 'Result<D, E>',
    type: 'core/Result',
    guide: '/docs/result',
    text: 'A value or a typed error. Map, flatMap and recover without throwing.',
  },
  {
    name: 'Try<T>',
    type: 'core/Try',
    guide: '/docs/try',
    text: 'Runs code that may throw and keeps the exception as a value.',
  },
  {
    name: 'Either<L, R>',
    type: 'core/Either',
    guide: '/docs/either',
    text: 'One of two values, with map, flatMap and swap.',
  },
  {
    name: 'Nullable<T>',
    type: 'core/Nullable',
    guide: '/docs/nullable',
    text: 'Optional-style, with or, stream and ifPresentOrElse on Java 8.',
  },
  {
    name: 'Retryable<R>',
    type: 'util.resilience/Retryable',
    guide: '/docs/retryable',
    text: 'Fixed, linear or exponential backoff, and the reason it stopped.',
  },
  {
    name: 'Scope',
    type: 'util.function/Scope',
    guide: '/docs/scope',
    text: 'mutate, transform and execute, for expression-style code.',
  },
  {
    name: 'UUID64',
    type: 'util/UUID64',
    guide: '/docs/uuid64',
    text: 'UUIDs as 22-character, URL-safe Base64 strings.',
  },
  {
    name: 'Throwing*',
    type: 'util.function/ThrowingFunction',
    guide: '/docs/throwing-interfaces',
    text: 'Function, Supplier, Consumer and Runnable that may throw checked exceptions.',
  },
];
