import { Component, computed, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  FilterConfig,
  FilterDataType,
  FilterOperator,
  FilterPrimitive,
} from './filter.model';

@Component({
  selector: 'app-filter-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filter-card">
      <!-- 1. Filter Data Type -->
      <select
        [ngModel]="filter().filterType"
        (ngModelChange)="onFilterTypeChange($event)"
      >
        <option value="string">String</option>
        <option value="number">Number</option>
        <option value="date">Date</option>
      </select>

      <!-- 2. Operator Type -->
      <select
        [ngModel]="filter().type"
        (ngModelChange)="onOperatorChange($event)"
      >
        @for (op of availableOperators(); track op) {
          <option [value]="op">{{ op }}</option>
        }
      </select>

      <!-- 3. Dynamic Value Inputs -->
      @switch (inputMode()) {
        <!-- Mode A: Single Value -->
        @case ('single') {
          <input
            [type]="htmlInputType()"
            [ngModel]="filter().value"
            (ngModelChange)="updateSingleValue($event)"
            placeholder="Enter value"
          />
        }

        <!-- Mode B: Range (2 Inputs: Min & Max) -->
        @case ('range') {
          <div class="range-group">
            <input
              [type]="htmlInputType()"
              [ngModel]="arrayValues()[0]"
              (ngModelChange)="updateRangeValue(0, $event)"
              placeholder="From"
            />
            <span>to</span>
            <input
              [type]="htmlInputType()"
              [ngModel]="arrayValues()[1]"
              (ngModelChange)="updateRangeValue(1, $event)"
              placeholder="To"
            />
          </div>
        }

        <!-- Mode C: List (Add / Remove / Update multiple values) -->
        @case ('list') {
          <div class="list-editor">
            @for (item of arrayValues(); track $index) {
              <div class="list-item">
                <input
                  [type]="htmlInputType()"
                  [ngModel]="item"
                  (ngModelChange)="updateListItem($index, $event)"
                />
                <button type="button" class="btn-icon" (click)="removeListItem($index)">✕</button>
              </div>
            }
            <button type="button" class="btn-add-val" (click)="addListItem()">+ Add Value</button>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .filter-card {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: flex-start;
      padding: 12px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    }
    .range-group {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .list-editor {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .list-item {
      display: flex;
      gap: 6px;
      align-items: center;
    }
    .btn-icon {
      padding: 4px 8px;
      color: #dc2626;
      border-color: #fecaca;
    }
    .btn-icon:hover {
      background: #fef2f2;
    }
    .btn-add-val {
      align-self: flex-start;
      color: #2563eb;
      border-color: #bfdbfe;
    }
    .btn-add-val:hover {
      background: #eff6ff;
    }
  `],
})
export class FilterEditorComponent {
  filter = model.required<FilterConfig>();

  availableOperators = computed<FilterOperator[]>(() => {
    const type = this.filter().filterType;
    if (type === 'string') {
      return ['equals', 'notEquals', 'contains', 'in', 'notIn'];
    }
    return [
      'equals',
      'notEquals',
      'greaterThan',
      'lessThan',
      'inRange',
      'notInRange',
      'in',
      'notIn',
    ];
  });

  inputMode = computed<'single' | 'range' | 'list'>(() => {
    const op = this.filter().type;
    if (op === 'inRange' || op === 'notInRange') return 'range';
    if (op === 'in' || op === 'notIn') return 'list';
    return 'single';
  });

  htmlInputType = computed(() => {
    const map: Record<FilterDataType, string> = {
      string: 'text',
      number: 'number',
      date: 'date',
    };
    return map[this.filter().filterType];
  });

  arrayValues = computed<FilterPrimitive[]>(() => {
    const val = this.filter().value;
    return Array.isArray(val) ? val : [];
  });

  onFilterTypeChange(newFilterType: FilterDataType) {
    this.filter.set({
      filterType: newFilterType,
      type: 'equals',
      value: this.getDefaultValue(newFilterType),
    });
  }

  onOperatorChange(newType: FilterOperator) {
    const defaultVal = this.getDefaultValue(this.filter().filterType);
    let nextValue: FilterPrimitive | FilterPrimitive[];

    if (newType === 'inRange' || newType === 'notInRange') {
      nextValue = [defaultVal, defaultVal];
    } else if (newType === 'in' || newType === 'notIn') {
      nextValue = [defaultVal];
    } else {
      nextValue = defaultVal;
    }

    this.filter.update((curr) => ({ ...curr, type: newType, value: nextValue }));
  }

  updateSingleValue(val: FilterPrimitive) {
    this.filter.update((curr) => ({ ...curr, value: val }));
  }

  updateRangeValue(index: 0 | 1, val: FilterPrimitive) {
    this.filter.update((curr) => {
      const range = Array.isArray(curr.value) ? [...curr.value] : ['', ''];
      range[index] = val;
      return { ...curr, value: range };
    });
  }

  addListItem() {
    const defaultVal = this.getDefaultValue(this.filter().filterType);
    this.filter.update((curr) => {
      const list = Array.isArray(curr.value)
        ? [...curr.value, defaultVal]
        : [defaultVal];
      return { ...curr, value: list };
    });
  }

  updateListItem(index: number, val: FilterPrimitive) {
    this.filter.update((curr) => {
      const list = Array.isArray(curr.value) ? [...curr.value] : [];
      list[index] = val;
      return { ...curr, value: list };
    });
  }

  removeListItem(index: number) {
    this.filter.update((curr) => {
      const list = Array.isArray(curr.value)
        ? curr.value.filter((_, i) => i !== index)
        : [];
      return { ...curr, value: list };
    });
  }

  private getDefaultValue(type: FilterDataType): FilterPrimitive {
    if (type === 'number') return 0;
    if (type === 'date') return new Date().toISOString().split('T')[0];
    return '';
  }
}
