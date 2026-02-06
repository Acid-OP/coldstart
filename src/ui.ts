import chalk from 'chalk';
import ora, { Ora } from 'ora';
import { Service, ServiceStatus } from './types';

export class UI {
  private spinner: Ora | null = null;

  header(text: string): void {
    console.log(chalk.bold.cyan(`\n${text}`));
    console.log(chalk.cyan('═'.repeat(50)));
  }

  section(text: string): void {
    console.log(chalk.bold(`\n${text}`));
  }

  info(text: string): void {
    console.log(chalk.gray(`  ${text}`));
  }

  success(text: string): void {
    console.log(chalk.green(`  ✓ ${text}`));
  }

  error(text: string): void {
    console.log(chalk.red(`  ✗ ${text}`));
  }

  warning(text: string): void {
    console.log(chalk.yellow(`  ! ${text}`));
  }

  startSpinner(text: string): void {
    this.spinner = ora(text).start();
  }

  updateSpinner(text: string): void {
    if (this.spinner) {
      this.spinner.text = text;
    }
  }

  succeedSpinner(text: string): void {
    if (this.spinner) {
      this.spinner.succeed(text);
      this.spinner = null;
    }
  }

  failSpinner(text: string): void {
    if (this.spinner) {
      this.spinner.fail(text);
      this.spinner = null;
    }
  }

  stopSpinner(): void {
    if (this.spinner) {
      this.spinner.stop();
      this.spinner = null;
    }
  }

  displayServices(services: Service[]): void {
    services.forEach((service, index) => {
      console.log(chalk.bold(`  ${index + 1}. ${service.name}`));
      console.log(chalk.gray(`     ${service.url}`));
      console.log(chalk.gray(`     Type: ${service.type}\n`));
    });
  }

  displayReport(statuses: ServiceStatus[]): void {
    this.header('📊 Status Report');
    statuses.forEach(({ service, ready, statusCode }) => {
      const icon = ready ? '✅' : '⚠️';
      const status = ready
        ? chalk.green(`Ready (${statusCode})`)
        : chalk.yellow(`Needs attention (${statusCode || 'timeout'})`);
      console.log(`  ${icon} ${service.name}: ${status}`);
    });
  }

  timestamp(): string {
    return new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  clear(): void {
    console.clear();
  }
}
