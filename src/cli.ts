import inquirer from 'inquirer';
import { Service, ServiceType } from './types';
import { UI } from './ui';

/**
 * Handles CLI interactions and user input
 */
export class CLI {
  private ui: UI;

  constructor() {
    this.ui = new UI();
  }

  async getServices(): Promise<Service[]> {
    this.ui.header('🔥 Keep Services Warm');
    this.ui.info('🚀 Prevent cold starts for demos and interviews');
    this.ui.info('✨ Perfect for interviews, hackathons, and presentations\n');

    const { numServices } = await inquirer.prompt<{ numServices: number }>([
      {
        type: 'number',
        name: 'numServices',
        message: 'How many services?',
        default: 1,
        validate: (input: number) =>
          input > 0 && input <= 20 ? true : 'Enter a number between 1 and 20',
      },
    ]);

    const services: Service[] = [];

    for (let i = 0; i < numServices; i++) {
      console.log(chalk.bold.cyan(`\n📝 Service ${i + 1}`));

      const service = await inquirer.prompt<Service>([
        {
          type: 'input',
          name: 'name',
          message: 'Name:',
          default: `Service ${i + 1}`,
          validate: (input: string) => input.trim() !== '' || 'Name required',
        },
        {
          type: 'input',
          name: 'url',
          message: 'URL:',
          validate: (input: string) =>
            /^https?:\/\/.+/.test(input) || 'Valid URL required',
        },
        {
          type: 'list',
          name: 'type',
          message: 'Type:',
          choices: [
            { name: '🌐 HTTP Server', value: 'http' },
            { name: '⚡ WebSocket Server', value: 'websocket' },
          ],
        },
      ]);

      services.push(service);
    }

    return services;
  }

  async confirmServices(services: Service[]): Promise<boolean> {
    this.ui.section('📋 Configuration');
    this.ui.displayServices(services);

    const { confirm } = await inquirer.prompt<{ confirm: boolean }>([
      {
        type: 'confirm',
        name: 'confirm',
        message: 'Proceed with this configuration?',
        default: true,
      },
    ]);

    return confirm;
  }

  async enableKeepAlive(): Promise<boolean> {
    const { keepAlive } = await inquirer.prompt<{ keepAlive: boolean }>([
      {
        type: 'confirm',
        name: 'keepAlive',
        message: 'Enable keep-alive mode?',
        default: true,
      },
    ]);

    return keepAlive;
  }
}

import chalk from 'chalk';
