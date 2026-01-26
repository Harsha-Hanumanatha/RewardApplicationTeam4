import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { RewardApiService } from '../../services/reward-api.service';

@Component({
  selector: 'app-add-customer',
  templateUrl: './add-customer.component.html',
  styleUrls: ['./add-customer.component.css']
})
export class AddCustomerComponent {

  maxDate: string = new Date().toISOString().split('T')[0];

  // We keep phoneNum as a STRING here for Form Validation (Regex)
  customer = {
    firstName: '',
    lastName: '',
    email: '',
    phoneNum: '', 
    doj: this.maxDate,
    isActive: true,
    customerType: 'REGULAR' 
  };

  isLoading = false;
  message = '';
  errorMsg = '';

  constructor(private apiService: RewardApiService, private router: Router) {}

  onSubmit() {
    this.isLoading = true;
    this.message = '';
    this.errorMsg = '';

    // --- CONVERSION STEP ---
    // We create a new object to send to the backend.
    // We convert the phone string "98765..." to a Number 98765...
    const backendData = {
      ...this.customer,
      phoneNum: Number(this.customer.phoneNum) 
    };

    this.apiService.addCustomer(backendData).subscribe({
      next: (res) => {
        this.message = 'Customer Added Successfully!';
        this.isLoading = false;
        setTimeout(() => this.router.navigate(['/']), 1500);
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Failed to add customer. Check inputs.';
        this.isLoading = false;
      }
    });
  }
  // Helper to prevent typing letters in the phone field
  onlyNumbers(event: any) {
    const pattern = /[0-9]/;
    const inputChar = String.fromCharCode(event.charCode);
    if (!pattern.test(inputChar)) {
      event.preventDefault(); // Stop the character from being typed
    }
  }
}