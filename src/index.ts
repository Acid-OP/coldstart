#!/usr/bin/env node

import chalk from 'chalk';
import { CLI } from './cli';
import { ServiceWarmer, KeepAlive } from './warmup';
import { UI } from './ui';

async function main(): Promise<void> {
  const ui = new UI();
  const cli = new CLI();

  try {
    const services = await cli.getServices();
    const confirmed = await cli.confirmServices(services);

    if (!confirmed) {
      ui.info('\nCancelled');
      process.exit(0);
    }

    const warmer = new ServiceWarmer();
    const result = await warmer.warmup(services);

    if (!result.success) {
      process.exit(1);
    }

    const enableKeepAlive = await cli.enableKeepAlive();

    if (enableKeepAlive) {
      const keepAlive = new KeepAlive(services);
      keepAlive.start();
    } else {
      console.log(chalk.green('\n  ✨ Warmup complete\n'));
      process.exit(0);
    }
  } catch (error) {
    if (error instanceof Error) {
      ui.error(`Error: ${error.message}`);
    }
    process.exit(1);
  }
}

main();
