import { Service, ServiceStatus, WarmupResult } from './types';
import { pingService, verifyService, checkService } from './service-checker';
import { UI } from './ui';

const INITIALIZATION_DELAY = 20000;

/**
 * Orchestrates the warmup process for all services
 */
export class ServiceWarmer {
  private ui: UI;

  constructor() {
    this.ui = new UI();
  }

  async warmup(services: Service[]): Promise<WarmupResult> {
    this.ui.header('🚀 Service Warmup');

    const wakeResults = await this.wakeServices(services);
    await this.waitForInitialization();
    const verifyResults = await this.verifyServices(services);

    const statuses: ServiceStatus[] = services.map((service, index) => ({
      service,
      ready: verifyResults[index],
    }));

    this.ui.displayReport(statuses);

    const success = statuses.every(s => s.ready);

    if (success) {
      console.log(chalk.bold.green('\n🎉 ALL SYSTEMS GO! 🎉'));
      console.log(chalk.green('✨ All services are FULLY WARMED UP and READY!'));
      console.log(chalk.green('🚀 Zero cold start delays!\n'));
    } else {
      this.ui.warning('⚠️  Some services need attention');
    }

    return { success, services: statuses };
  }

  private async wakeServices(services: Service[]): Promise<boolean[]> {
    this.ui.section('💤 → ⚡ Waking services...');

    const results = await Promise.all(
      services.map(async (service) => {
        this.ui.startSpinner(`${service.name}...`);
        const success = await pingService(service);

        if (success) {
          this.ui.succeedSpinner(`${service.name}`);
        } else {
          this.ui.failSpinner(`${service.name}`);
        }

        return success;
      })
    );

    return results;
  }

  private async waitForInitialization(): Promise<void> {
    this.ui.section('⏳ Initializing services...');
    this.ui.startSpinner('📦 Loading dependencies...');

    await new Promise(resolve => setTimeout(resolve, INITIALIZATION_DELAY));

    this.ui.succeedSpinner('✅ Initialization complete');
  }

  private async verifyServices(services: Service[]): Promise<boolean[]> {
    this.ui.section('🔍 Verifying stability...');

    const results = await Promise.all(
      services.map(async (service) => {
        this.ui.startSpinner(`${service.name}...`);
        const verified = await verifyService(service);

        if (verified) {
          this.ui.succeedSpinner(`${service.name}`);
        } else {
          this.ui.failSpinner(`${service.name}`);
        }

        return verified;
      })
    );

    return results;
  }
}

/**
 * Keeps services alive by pinging them at regular intervals
 */
export class KeepAlive {
  private ui: UI;
  private services: Service[];
  private intervalMinutes: number;
  private isRunning: boolean = false;

  constructor(services: Service[], intervalMinutes: number = 5) {
    this.ui = new UI();
    this.services = services;
    this.intervalMinutes = intervalMinutes;
  }

  start(): void {
    this.isRunning = true;
    this.ui.section('♻️  Keep-Alive Mode');
    this.ui.info(`Pinging every ${this.intervalMinutes} minutes`);
    this.ui.info('Press Ctrl+C to stop\n');

    this.setupGracefulShutdown();
    this.run();
  }

  stop(): void {
    this.isRunning = false;
  }

  private setupGracefulShutdown(): void {
    process.on('SIGINT', () => {
      console.log(chalk.yellow('\n\n  👋 Keep-alive stopped'));
      process.exit(0);
    });
  }

  private async run(): Promise<void> {
    let count = 1;

    while (this.isRunning) {
      console.log(chalk.gray(`\n⏰ [${this.ui.timestamp()}] Ping #${count}`));

      await Promise.all(
        this.services.map(async (service) => {
          const result = await checkService(service);
          const status = result.ready ? chalk.green(result.statusCode) : chalk.red('error');
          console.log(`  ${service.name}: ${status}`);
        })
      );

      count++;

      if (this.isRunning) {
        await this.sleep(this.intervalMinutes * 60 * 1000);
      }
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

import chalk from 'chalk';
