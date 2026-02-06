import axios, { AxiosResponse } from 'axios';
import { Service, ServiceType } from './types';

const HTTP_SUCCESS_CODES = [200, 301, 302, 304];
const WEBSOCKET_SUCCESS_CODES = [101, 200, 426];

/**
 * Checks if a service is responding correctly based on its type
 */
export async function checkService(service: Service): Promise<{ ready: boolean; statusCode: number }> {
  try {
    const response: AxiosResponse = await axios.get(service.url, {
      timeout: 30000,
      validateStatus: () => true,
    });

    const ready = isServiceReady(service.type, response.status);

    return { ready, statusCode: response.status };
  } catch (error) {
    return { ready: false, statusCode: 0 };
  }
}

/**
 * Determines if a service is ready based on its type and HTTP status code
 */
function isServiceReady(type: ServiceType, statusCode: number): boolean {
  if (type === 'websocket') {
    return WEBSOCKET_SUCCESS_CODES.includes(statusCode);
  }
  return HTTP_SUCCESS_CODES.includes(statusCode);
}

/**
 * Pings a service with retry logic
 */
export async function pingService(
  service: Service,
  maxAttempts: number = 5,
  retryDelay: number = 5000
): Promise<boolean> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const result = await checkService(service);

    if (result.ready) {
      return true;
    }

    if (attempt < maxAttempts) {
      await sleep(retryDelay);
    }
  }

  return false;
}

/**
 * Verifies service stability by checking multiple times
 */
export async function verifyService(
  service: Service,
  checks: number = 3,
  checkInterval: number = 2000
): Promise<boolean> {
  for (let i = 0; i < checks; i++) {
    const result = await checkService(service);

    if (!result.ready) {
      return false;
    }

    if (i < checks - 1) {
      await sleep(checkInterval);
    }
  }

  return true;
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
