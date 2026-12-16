import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackofficeService } from '../../services/backoffice.service';
import { ToastService } from '../../services/toast.service';
import { CreateSurveyOptionRequest } from '../../models/backoffice.models';

@Component({
  selector: 'app-surveys',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './surveys.html'
})
export class SurveysComponent {
  public backoffice = inject(BackofficeService);
  private toast = inject(ToastService);

  public isCreateModalOpen = signal<boolean>(false);

  // Form Model
  public newPrompt = signal<string>('');
  public newType = signal<'SingleChoice' | 'MultiChoice' | 'Text'>('SingleChoice');
  public newSortOrder = signal<number>(4);
  public newOptions = signal<CreateSurveyOptionRequest[]>([
    { optionText: '', categoryTag: '', sortOrder: 1 },
    { optionText: '', categoryTag: '', sortOrder: 2 }
  ]);

  public openModal(): void {
    this.newPrompt.set('');
    this.newType.set('SingleChoice');
    this.newSortOrder.set(this.backoffice.surveyQuestions().length + 1);
    this.newOptions.set([
      { optionText: '', categoryTag: '', sortOrder: 1 },
      { optionText: '', categoryTag: '', sortOrder: 2 }
    ]);
    this.isCreateModalOpen.set(true);
  }

  public addOptionRow(): void {
    const list = this.newOptions();
    this.newOptions.set([...list, { optionText: '', categoryTag: '', sortOrder: list.length + 1 }]);
  }

  public removeOptionRow(index: number): void {
    const list = this.newOptions().filter((_, i) => i !== index);
    this.newOptions.set(list);
  }

  public async saveQuestion(): Promise<void> {
    const text = this.newPrompt().trim();
    if (!text) {
      this.toast.error('Please specify a question prompt.');
      return;
    }

    const validOptions = this.newOptions()
      .filter(o => o.optionText.trim().length > 0)
      .map((o, idx) => ({
        optionText: o.optionText.trim(),
        categoryTag: o.categoryTag.trim() || 'General',
        sortOrder: idx + 1
      }));

    if (this.newType() !== 'Text' && validOptions.length === 0) {
      this.toast.error('Please add at least one answer option.');
      return;
    }

    const ok = await this.backoffice.addSurveyQuestion({
      questionText: text,
      questionType: this.newType(),
      sortOrder: this.newSortOrder(),
      options: validOptions
    });

    if (ok) {
      this.toast.success('Published new onboarding survey question!');
      this.isCreateModalOpen.set(false);
    } else {
      this.toast.error('Failed to publish onboarding survey question.');
    }
  }

  public async deleteQuestion(id: string): Promise<void> {
    if (confirm('Delete this onboarding survey question?')) {
      const ok = await this.backoffice.deleteSurveyQuestion(id);
      if (ok) {
        this.toast.success('Deleted survey question.');
      } else {
        this.toast.error('Failed to delete survey question.');
      }
    }
  }
}
