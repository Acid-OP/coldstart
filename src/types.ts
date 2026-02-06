export type ServiceType = 'http' | 'websocket';

export interface Service {
  name: string;
  url: string;
  type: ServiceType;
}

export interface ServiceStatus {
  service: Service;
  ready: boolean;
  statusCode?: number;
}

export interface WarmupResult {
  success: boolean;
  services: ServiceStatus[];
}
