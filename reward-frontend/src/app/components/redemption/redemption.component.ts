import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RewardApiService } from '../../services/reward-api.service';
import { RewardItem, RedemptionRequest } from '../../models/api-models';

@Component({
  selector: 'app-redemption',
  templateUrl: './redemption.component.html',
  styleUrls: ['./redemption.component.css']
})
export class RedemptionComponent implements OnInit {

  catalog: RewardItem[] = [];

  quantities: { [key: number]: number } = {}; 
  
  totalPointsRequired = 0;
  currentBalance = 0; 
  isLoading = false;
  
  successMsg = '';
  errorMsg = '';
  
  // Context
  cardNum = '';

  constructor(private apiService: RewardApiService, private router: Router) {}

  ngOnInit(): void {

    this.cardNum = this.apiService.cardNumber;
    
    this.loadCatalog();
    this.loadUserBalance();
  }

  loadUserBalance() {
    this.apiService.getCustomerById(this.apiService.customerId).subscribe({
      next: (data) => {
        
        if (data.creditCard && data.creditCard.length > 0) {
           
           const card = data.creditCard.find(c => c.cardNumber === this.cardNum) || data.creditCard[0];
           this.currentBalance = card.rewardPoints || 0;
           this.cardNum = card.cardNumber; 
        } else {
          this.currentBalance = 0;
        }
      }
    });
  }

  loadCatalog() {
    this.isLoading = true;
    this.apiService.getCatalog().subscribe({
      next: (data) => {
        this.catalog = data;
        // Initialize counts to 0
        this.catalog.forEach(item => this.quantities[item.id] = 0);
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Error loading catalog", err);
        this.errorMsg = "Failed to load rewards. Is Backend running?";
        this.isLoading = false;
      }
    });
  }

  updateQty(item: RewardItem, change: number) {
    if (this.successMsg) {
      this.successMsg = ''; 
    }

    const currentQty = this.quantities[item.id] || 0;
    const newQty = currentQty + change;

    if (newQty < 0) return;

    // Prevent adding if User can't afford it
    if (change > 0 && (this.totalPointsRequired + item.pointsRequired) > this.currentBalance) {
      return; 
    }

    this.quantities[item.id] = newQty;
    this.calculateTotal();
  }

  goBack() {
    this.router.navigate(['/dashboard']); // Assuming your route is 'dashboard'
  }

  calculateTotal() {
    this.totalPointsRequired = 0;
    this.catalog.forEach(item => {
      const qty = this.quantities[item.id] || 0;
      this.totalPointsRequired += (qty * item.pointsRequired);
    });
  }

  redeemPoints() {
    if (this.totalPointsRequired === 0) return;

    if (this.totalPointsRequired > this.currentBalance) {
      this.errorMsg = "Insufficient Balance!";
      return;
    }

    if(!confirm(`Confirm redemption of ${this.totalPointsRequired} points?`)) return;

    this.isLoading = true;
    this.successMsg = '';
    this.errorMsg = '';
    const itemNamesList: string[] = [];
    
    this.catalog.forEach(item => {
      const qty = this.quantities[item.id] || 0;
      for(let i = 0; i < qty; i++) {
        itemNamesList.push(item.name);
      }
    });

    const request: RedemptionRequest = {
      itemNames: itemNamesList,
      totalPoints: this.totalPointsRequired
    };

    // Use cardNum from context
    this.apiService.redeemPoints(this.cardNum, request).subscribe({
      next: (res) => {
        this.successMsg = `Success! Order ID: ${res.orderId}. New Balance: ${res.remainingBalance}`;
        this.currentBalance = res.remainingBalance; // Update UI immediately
        this.isLoading = false;
        
        // Reset UI
        this.totalPointsRequired = 0;
        this.catalog.forEach(item => this.quantities[item.id] = 0);
      },
      error: (err) => {
        this.errorMsg = err.error?.exceptionMessage || 'Redemption Failed!';
        this.isLoading = false;
      }
    });
  }
}