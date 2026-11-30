# Debugging and Fixing Angular Reactive Forms Validation Issues

> **Classification:** Independent Technical Demonstration  
> **Domain:** Angular, Reactive Forms, TypeScript, Form Validation

---

## 1. Problem Description

In an Angular Reactive Form with password confirmation and conditional fields (e.g., requiring a company tax ID only when `"Business"` account type is selected):
1. Submitting the form without touching any fields fails to display validation errors on the screen.
2. Changing the `password` field does not re-evaluate the `confirmPassword` mismatch error if `confirmPassword` was already filled in.
3. Toggling `accountType` from `"Personal"` to `"Business"` leaves the form invalid or valid inconsistently because `taxId` validators are not updated and recalculated.

### Reproduction Steps
1. Click **Submit** on an untouched form — no field-level errors appear.
2. Enter matching passwords in `password` and `confirmPassword`, then edit `password` — mismatch error does not appear.
3. Switch `accountType` from `"Personal"` to `"Business"` — `taxId` required state does not update form validity until the field is manually edited.

---

## 2. Root Cause

1. **Missing `markAllAsTouched()` on Submit:** Angular validation error messages typically check `control.invalid && (control.dirty || control.touched)`. When a user clicks **Submit** immediately, controls remain `untouched` and `pristine`, so errors exist in the `FormGroup` model but remain hidden in the template.
2. **Control-Level Validator Scope:** A validator attached only to `confirmPassword` only runs when `confirmPassword` changes—not when `password` changes—unless a `FormGroup`-level cross-field validator is used (or `updateValueAndValidity()` is triggered).
3. **Stale Validity After Dynamic Validator Changes:** Calling `setValidators(...)` or `clearValidators()` modifies the validator list on a control, but Angular does **not** recalculate the control's `status` or parent `FormGroup` validity until `updateValueAndValidity()` is called.

---

## 3. Technical Explanation

- **Form-Level Cross-Field Validation:** Attaching a `ValidatorFn` to the parent `FormGroup` ensures Angular re-runs the validator whenever **any** child control (`password` or `confirmPassword`) changes.
- **Explicit Validity Recalculation:** When dynamically toggling `Validators.required` on `taxId` in response to `accountType.valueChanges`, calling `taxIdControl.updateValueAndValidity({ emitEvent: false })` immediately syncs the control and parent `FormGroup` status without triggering infinite `valueChanges` loops.
- **Submit Guard:** Calling `this.form.markAllAsTouched()` at the start of `onSubmit()` ensures every invalid control reveals its error message when submission is attempted.

---

## 4. Proposed Solution

1. Move password matching into a typed `FormGroup`-level `ValidatorFn` (`passwordsMatchValidator`).
2. Subscribe to `accountType.valueChanges` (using `takeUntilDestroyed()`) to apply or clear `Validators.required` on `taxId`, followed by `updateValueAndValidity()`.
3. Call `this.form.markAllAsTouched()` and return early in `onSubmit()` when `this.form.invalid` is true.

---

## 5. Code Example

```typescript
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export const passwordsMatchValidator: ValidatorFn = (
  group: AbstractControl
): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;

  if (!password || !confirmPassword) {
    return null;
  }

  return password === confirmPassword ? null : { passwordMismatch: true };
};

@Component({
  selector: 'app-account-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <label for="accountType">Account Type</label>
      <select id="accountType" formControlName="accountType">
        <option value="personal">Personal</option>
        <option value="business">Business</option>
      </select>

      <div *ngIf="form.controls.accountType.value === 'business'">
        <label for="taxId">Business Tax ID</label>
        <input id="taxId" formControlName="taxId" />
        <small *ngIf="showError('taxId', 'required')">
          Tax ID is required for business accounts.
        </small>
      </div>

      <label for="password">Password</label>
      <input id="password" type="password" formControlName="password" />
      <small *ngIf="showError('password', 'minlength')">
        Password must be at least 8 characters.
      </small>

      <label for="confirmPassword">Confirm Password</label>
      <input id="confirmPassword" type="password" formControlName="confirmPassword" />
      <small
        *ngIf="
          form.hasError('passwordMismatch') &&
          (form.controls.confirmPassword.touched || form.controls.confirmPassword.dirty)
        "
      >
        Passwords do not match.
      </small>

      <button type="submit">Save Account</button>
    </form>
  `,
})
export class AccountFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  submitted = false;

  readonly form = this.fb.nonNullable.group(
    {
      accountType: ['personal' as 'personal' | 'business'],
      taxId: [''],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatchValidator }
  );

  ngOnInit(): void {
    this.form.controls.accountType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((type) => {
        const taxIdControl = this.form.controls.taxId;
        if (type === 'business') {
          taxIdControl.setValidators([Validators.required]);
        } else {
          taxIdControl.clearValidators();
          taxIdControl.setValue('', { emitEvent: false });
        }
        taxIdControl.updateValueAndValidity();
      });
  }

  showError(controlName: keyof typeof this.form.controls, errorKey: string): boolean {
    const control = this.form.controls[controlName];
    return control.hasError(errorKey) && (control.touched || control.dirty);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitted = true;
  }
}
```

---

## 6. Tests (Example Jasmine / Angular TestBed Specification)

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccountFormComponent } from './account-form.component';

describe('AccountFormComponent (Reactive Forms Validation)', () => {
  let fixture: ComponentFixture<AccountFormComponent>;
  let component: AccountFormComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AccountFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should mark all controls as touched and block submit when form is invalid', () => {
    component.onSubmit();
    fixture.detectChanges();

    expect(component.submitted).toBeFalse();
    expect(component.form.controls.password.touched).toBeTrue();
    expect(component.form.controls.confirmPassword.touched).toBeTrue();
  });

  it('should re-evaluate passwordMismatch when password changes after confirmPassword', () => {
    component.form.controls.password.setValue('StrongPass1');
    component.form.controls.confirmPassword.setValue('StrongPass1');
    expect(component.form.hasError('passwordMismatch')).toBeFalse();

    component.form.controls.password.setValue('ChangedPass2');
    expect(component.form.hasError('passwordMismatch')).toBeTrue();
  });

  it('should require taxId only when accountType is business', () => {
    const taxId = component.form.controls.taxId;
    expect(taxId.hasError('required')).toBeFalse();

    component.form.controls.accountType.setValue('business');
    expect(taxId.hasError('required')).toBeTrue();

    component.form.controls.accountType.setValue('personal');
    expect(taxId.hasError('required')).toBeFalse();
  });
});
```

---

## 7. Expected Result

- Submitting an incomplete form immediately marks all controls as touched and surfaces validation feedback.
- Cross-field password mismatch errors stay synchronized regardless of which password field is edited.
- Conditional validators on `taxId` update and recalculate form validity immediately when `accountType` changes.
