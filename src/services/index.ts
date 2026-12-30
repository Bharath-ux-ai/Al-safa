import type { Services } from './contracts';
import { createMockServices } from './mock';
import { browserStorage } from './mock/storage';

/**
 * Composition root: the only place that knows which implementation is running.
 * To go live, build API-backed classes for the same interfaces and return them here.
 */
export const services: Services = createMockServices(browserStorage());
export { ServiceError } from './contracts';
