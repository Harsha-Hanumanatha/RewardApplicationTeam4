import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RewardApiService } from '../services/reward-api.service';
import { Customer, CreditCard } from '../models/api-models';

@Component({
  selector: 'app-customer-dashboard',
  templateUrl: './customer-dashboard.component.html',
  styleUrls: ['./customer-dashboard.component.css']
})
export class CustomerDashboardComponent implements OnInit {

  customer: Customer | null = null;
  selectedCard: CreditCard | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private apiService: RewardApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.fetchCustomerDetails(Number(idParam));
    }
  }

  deleteSelectedCard() {
    if (!this.selectedCard) return;

    const cardNum = this.selectedCard.cardNumber;
    const confirmMsg = `Are you sure you want to delete card ending in ${cardNum.slice(-4)}?`;

    if (confirm(confirmMsg)) {
      this.loading = true; // Show loading spinner
      
      this.apiService.deleteCard(cardNum).subscribe({
        next: (res) => {
          alert("Card Deleted Successfully!");
          // Reload the profile to refresh the list of active cards
          this.fetchCustomerDetails(this.customer!.customerId); 
        },
        error: (err) => {
          console.error(err);
          alert("Failed to delete card.");
          this.loading = false;
        }
      });
    }
  }


  fetchCustomerDetails(id: number) {
    this.apiService.getCustomerById(id).subscribe({
      next: (data: Customer) => {
        this.customer = data;
        
        if (this.customer.creditCard) {
            this.customer.creditCard = this.customer.creditCard.filter(c => c.isCardActive !== false);
        }


        if (this.customer.creditCard && this.customer.creditCard.length > 0) {
             this.onCardSelect(this.customer.creditCard[0]);
        } else {
            this.selectedCard = null; 
        }
        
        this.loading = false;
      },
      error: (err) => {
        console.error("Customer not found", err);
        this.loading = false;
      }
    });
  }

  // Handle Card Switching
  onCardSelect(card: CreditCard) {
    this.selectedCard = card;
    if (this.customer) {
      this.apiService.setCustomerContext(this.customer.customerId, card.cardNumber);
    }
  }

  // Deactivate Logic
  deleteCustomer() {
    if(!this.customer) return;
    
    if(confirm(`Are you sure you want to deactivate ${this.customer.firstName}? They will be moved to the Inactive list.`)) {
      this.apiService.deleteCustomer(this.customer.customerId).subscribe({
        next: (res) => {
          alert("Customer Deactivated Successfully");
          this.router.navigate(['/']); 
        },
        error: (err) => alert("Failed to deactivate customer.")
      });
    }
  }

  navigateTo(path: string) {
    if (!this.selectedCard && this.customer?.isActive) {
        alert("Please link a credit card first!");
        return;
    }
    this.router.navigate([path]);
  }
}