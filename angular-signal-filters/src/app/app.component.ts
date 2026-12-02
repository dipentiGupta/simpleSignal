import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilterEditorComponent } from './filter-editor.component';
import { FilterConfig } from './filter.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FilterEditorComponent],
  template: `
    <div class="container">
      <h2>Angular Signal Filter Builder</h2>
      <p class="subtitle">Edit any filter below — changes sync automatically to the parent signal.</p>

      <div class="filters-list">
        @for (item of filters(); track $index) {
          <div class="row">
            <app-filter-editor
              [filter]="item"
              (filterChange)="updateFilterAt($index, $event)"
            />
            <button type="button" class="btn-delete" (click)="removeFilter($index)">
              Delete Filter
            </button>
          </div>
        }
      </div>

      <button type="button" class="btn-primary" (click)="addFilter()">
        + Add New Filter
      </button>

      <div class="json-panel">
        <h3>Parent Signal State (Live JSON):</h3>
        <pre>{{ filters() | json }}</pre>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 820px;
      margin: 0 auto;
    }
    .subtitle {
      color: #64748b;
      margin-top: -10px;
      margin-bottom: 20px;
    }
    .filters-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 16px;
    }
    .row {
      display: flex;
      gap: 10px;
      align-items: flex-start;
    }
    app-filter-editor {
      flex: 1;
    }
    .btn-delete {
      margin-top: 12px;
      color: #dc2626;
      border-color: #fecaca;
    }
    .btn-delete:hover {
      background: #fef2f2;
    }
    .btn-primary {
      background: #2563eb;
      color: #ffffff;
      border-color: #2563eb;
      padding: 8px 16px;
      font-weight: 600;
    }
    .btn-primary:hover {
      background: #1d4ed8;
    }
    .json-panel {
      margin-top: 28px;
      background: #1e293b;
      color: #e2e8f0;
      padding: 16px;
      border-radius: 8px;
    }
    .json-panel h3 {
      margin-top: 0;
      font-size: 14px;
      color: #94a3b8;
    }
    pre {
      margin: 0;
      font-size: 13px;
      overflow-x: auto;
    }
  `],
})
export class AppComponent {
  filters = signal<FilterConfig[]>([
    { filterType: 'string', type: 'equals', value: 'Laptop' },
    { filterType: 'string', type: 'contains', value: 'Pro' },
    { filterType: 'string', type: 'in', value: ['Electronics', 'Accessories', 'Audio'] },
    { filterType: 'number', type: 'greaterThan', value: 500 },
    { filterType: 'number', type: 'inRange', value: [100, 1000] },
    { filterType: 'date', type: 'equals', value: '2026-05-15' },
    { filterType: 'date', type: 'inRange', value: ['2025-01-01', '2025-12-31'] },
  ]);

  updateFilterAt(index: number, updatedFilter: FilterConfig) {
    this.filters.update((list) =>
      list.map((item, i) => (i === index ? updatedFilter : item))
    );
  }

  addFilter() {
    this.filters.update((list) => [
      ...list,
      { filterType: 'string', type: 'equals', value: '' },
    ]);
  }

  removeFilter(index: number) {
    this.filters.update((list) => list.filter((_, i) => i !== index));
  }
}
