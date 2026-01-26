import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RewardApiService } from '../../services/reward-api.service';
import { Customer } from '../../models/api-models';

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.css']
})
export class CustomerListComponent implements OnInit {

  allCustomers: Customer[] = [];
  filteredCustomers: Customer[] = [];
  
  // Tab State
  currentTab: 'active' | 'inactive' = 'active';

  searchName: string = '';
  searchCard: string = '';
  isLoading = false;
  errorMsg = '';

  constructor(private apiService: RewardApiService, private router: Router) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers() {
    this.isLoading = true;
    this.apiService.getAllCustomers().subscribe({
      next: (data) => {
        this.allCustomers = data;
        this.applyFilters();
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Error loading customers", err);
        this.errorMsg = "Failed to load customers.";
        this.isLoading = false;
      }
    });
  }

  setTab(tab: 'active' | 'inactive') {
    this.currentTab = tab;
    this.applyFilters();
  }

  onSearch() {
    this.applyFilters();
  }

  applyFilters() {
    // 1. Filter by Tab
    let temp = this.allCustomers.filter(c => 
      this.currentTab === 'active' ? c.isActive : !c.isActive
    );

    // 2. Filter by Name
    if (this.searchName) {
      temp = temp.filter(c => 
        (c.firstName + ' ' + c.lastName).toLowerCase().includes(this.searchName.toLowerCase())
      );
    }

    // 3. Filter by Card
    if (this.searchCard) {
      temp = temp.filter(c => {
        const hasCard = c.creditCard?.some(card => card.cardNumber.includes(this.searchCard));
        return hasCard;
      });
    }

    this.filteredCustomers = temp;
  }

  viewCustomer(customer: any) {
    const cardNum = (customer.creditCard && customer.creditCard.length > 0) 
                    ? customer.creditCard[0].cardNumber 
                    : '';
    
    this.apiService.setCustomerContext(customer.customerId, cardNum);
    this.router.navigate(['/dashboard', customer.customerId]);
  }

  // Add this method inside CustomerListComponent class
  restoreCustomer(custId: number) {
    if(confirm('Are you sure you want to restore this customer? They will become Active again.')) {
      this.isLoading = true;
      this.apiService.activateCustomer(custId).subscribe({
        next: (res) => {
          alert("Customer Restored Successfully!");
          this.loadCustomers(); // Reload list to move them back to 'Active' tab
        },
        error: (err) => {
          console.error(err);
          this.errorMsg = "Failed to restore customer.";
          this.isLoading = false;
        }
      });
    }
  }
}