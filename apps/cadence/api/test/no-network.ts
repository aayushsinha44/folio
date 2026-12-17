/**
 * Tests never reach the internet: a call to anything but this machine fails, so that a test that forgets
 * to fake a platform fails loudly instead of calling Google or Meta. Local calls are the test database's.
 */
const network = globalThis.fetch;
const isLocal = (url: string) => /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/.test(url);

globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url = input instanceof Request ? input.url : String(input);
  return isLocal(url) ? network(input, init) : Promise.reject(new Error(`A test tried to reach ${url}. Fake it with fakePlatform.`));
};
