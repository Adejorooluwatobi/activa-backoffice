import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackofficeService } from '../../services/backoffice.service';
import { ToastService } from '../../services/toast.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html'
})
export class SettingsComponent {
  public backoffice = inject(BackofficeService);
  public auth = inject(AuthService);
  private toast = inject(ToastService);
  public showToken = signal(false);

  public toggleLiveApi(checked: boolean): void {
    this.backoffice.updateSettings({ useLiveApi: checked });
    this.toast.info(`Switched to ${checked ? 'Live ASP.NET API' : 'Simulated Mock Store'}`);
  }

  public async testApi(): Promise<void> {
    this.toast.info('Pinging backend API...');
    const ok = await this.backoffice.pingApi();
    if (ok) {
      this.toast.success('Successfully connected to ASP.NET Core API!');
    } else {
      this.toast.error('Cannot reach API. Ensure Activa.Api is running.');
    }
  }

  public async refreshAiStatus(): Promise<void> {
    await this.backoffice.refreshAiStatus();
    this.toast.info('Refreshed Activa.Ai provider diagnostics.');
  }

  public async resetAiFailover(): Promise<void> {
    const ok = await this.backoffice.resetAiFailover();
    if (ok) {
      this.toast.success('Activa.Ai failover cooldowns cleared!');
    } else {
      this.toast.error('Unable to reset AI failover cooldowns.');
    }
  }

  public saveReputationWeights(): void {
    this.backoffice.persist();
    this.toast.success('Saved reputation scoring multipliers!');
  }

  public resetAllState(): void {
    if (confirm('Are you sure you want to reset all backoffice data to factory defaults?')) {
      this.backoffice.resetToDefaults();
      this.toast.success('Backoffice state reset to defaults.');
    }
  }
}
