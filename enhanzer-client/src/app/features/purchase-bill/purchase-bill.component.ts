import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';
import { LocationService } from '../../core/services/location.service';
import { Location } from '../../core/models/auth.models';
import { BillItem } from '../../core/models/purchase-bill.models';

@Component({
  selector: 'app-purchase-bill.component',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatSelectModule,
    MatButtonModule,
    MatTableModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './purchase-bill.component.html',
  styleUrl: './purchase-bill.component.scss',
})
export class PurchaseBillComponent implements OnInit {
  private fb = inject(FormBuilder);
  private locationService = inject(LocationService);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly ITEMS = ['Mango', 'Apple', 'Banana', 'Orange', 'Grapes', 'Kiwi', 'Strawberry'];

  locations = signal<Location[]>([]);
  loadingLocations = signal(true);
  billItems = signal<BillItem[]>([]);

  displayedColumns = ['item', 'batch', 'standardCost', 'standardPrice',
    'qty', 'freeQty', 'discount', 'totalCost', 'totalSelling'];

  billForm = this.fb.nonNullable.group({
    item: ['', Validators.required],
    batch: ['', Validators.required],
    standardCost: [0, [Validators.required, Validators.min(0.01)]],
    standardPrice: [0, [Validators.required, Validators.min(0.01)]],
    qty: [1, [Validators.required, Validators.min(1)]],
    freeQty: [0, Validators.min(0)],
    discount: [0, [Validators.min(0), Validators.max(100)]]
  });

  private formValues = toSignal(
    this.billForm.valueChanges.pipe(startWith(this.billForm.getRawValue())),
    { initialValue: this.billForm.getRawValue() }
  );

  filteredItems = computed(() => {
    const search = (this.formValues()?.item ?? '').toLowerCase();
    return this.ITEMS.filter(i => i.toLowerCase().includes(search));
  });

  totalCost = computed(() => {
    const v = this.formValues();
    const subtotal = (v?.standardCost ?? 0) * (v?.qty ?? 0);
    return subtotal - (subtotal * ((v?.discount ?? 0) / 100));
  });

  totalSelling = computed(() =>
    (this.formValues()?.standardPrice ?? 0) * (this.formValues()?.qty ?? 0));

  totalItems = computed(() => this.billItems().length);
  totalQty = computed(() => this.billItems().reduce((s, r) => s + r.qty, 0));

  ngOnInit(): void {
    this.locationService.getLocations().subscribe({
      next: locs => { this.locations.set(locs); this.loadingLocations.set(false); },
      error: () => this.loadingLocations.set(false)
    });
  }

  addItem(): void {
    if (this.billForm.invalid) { this.billForm.markAllAsTouched(); return; }
    const v = this.billForm.getRawValue();
    this.billItems.update(items => [...items, {
      ...v,
      totalCost: this.totalCost(),
      totalSelling: this.totalSelling()
    }]);
    this.billForm.reset({
      item: '', batch: '', standardCost: 0,
      standardPrice: 0, qty: 1, freeQty: 0, discount: 0
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

}
