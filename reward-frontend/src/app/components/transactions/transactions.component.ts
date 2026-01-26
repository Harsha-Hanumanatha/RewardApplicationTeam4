import { Component, OnInit } from '@angular/core';
import { RewardApiService } from '../../services/reward-api.service';
import { Transaction } from '../../models/api-models'; // Ensure you have this model

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.css']
})
export class TransactionsComponent implements OnInit {

  transactions: any[] = []; // Stores both Real (Processed) and Mock (Pending)
  pendingCount = 0;
  isLoading = false;
  message = '';
  errorMsg = '';
  
  // Context vars
  customerId = 0;
  cardNum = '';

  constructor(private apiService: RewardApiService) {}

  ngOnInit(): void {
    // 1. Get Context from Service (set during Dashboard selection)
    this.customerId = this.apiService.customerId;
    this.cardNum = this.apiService.cardNumber;

    if (this.cardNum) {
      this.loadHistory(); // Fetch DB Data immediately
    } else {
      this.errorMsg = "No Card selected. Please go back to Dashboard.";
    }
  }

  // --- 1. LOAD DB HISTORY (Processed) ---
  loadHistory() {
    this.isLoading = true;
    this.apiService.getTransactions(this.cardNum).subscribe({
      next: (data) => {
        // Mark all DB transactions as 'PROCESSED' for the UI
        this.transactions = data.map(t => ({
          ...t,
          status: 'PROCESSED' 
        }));
        
        this.updatePendingCount();
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Failed to load history", err);
        // If 404 or empty, just show empty list
        this.transactions = [];
        this.isLoading = false;
      }
    });
  }

  // 1. GENERATE MOCK TRANSACTIONS (With Random Past Dates)
  loadTransactions() {
    this.message = "Generated 50 New Pending Transactions!";
    this.errorMsg = '';

    const newMocks = [];

    for (let i = 1; i <= 50; i++) {
      newMocks.push({
        transactionId: 'TXN-' + Math.floor(Math.random() * 1000000),
        creditCard: { cardNumber: this.cardNum },
        item: `Item ${i}`,
        amount: Math.floor(Math.random() * 9990) + 10,
        
        // CALL THE HELPER FUNCTION HERE
        transactionDate: this.getRandomPastDate(), 
        
        status: 'PENDING'
      });
    }

    this.transactions = [...newMocks, ...this.transactions];
    this.updatePendingCount();
  }

  // 2. HELPER: Generate Random Date (1-30 days ago)
  getRandomPastDate(): string {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    date.setMinutes(date.getMinutes() - Math.floor(Math.random() * 1440));
    return date.toISOString().split('.')[0]; 
  }

  // 3. PROCESS: Send the date correctly
  processAll() {
    const pendingTxns = this.transactions.filter(t => t.status === 'PENDING');
    if (pendingTxns.length === 0) return;

    this.isLoading = true;

    // 1. Prepare the List of DTOs
    const batchPayload = pendingTxns.map(txn => ({
      item: txn.item,
      amount: txn.amount,
      transactionDate: txn.transactionDate, // Already formatted correctly
      status: 'Success'
    }));

    // 2. Send ONE Request
    this.apiService.processBatch(this.cardNum, batchPayload).subscribe({
      next: (res) => {
        // 3. Update UI: Mark ALL as processed
        pendingTxns.forEach(t => t.status = 'PROCESSED');
        
        this.message = "Batch Complete! " + res.pointsAdded + " Points Added.";
        this.isLoading = false;
        this.updatePendingCount();
      },
      error: (err) => {
        console.error("Batch Failed", err);
        this.errorMsg = err.error?.exceptionMessage || "Failed to process transactions.";
      
      this.isLoading = false;
      }
    });
  }

  checkIfFinished(current: number, total: number) {
    if (current === total) {
      this.isLoading = false;
      this.message = "Batch Processing Complete! Points Updated.";
      this.updatePendingCount();
      
      // Optional: Refresh from DB to be 100% sure context is synced
      // setTimeout(() => this.loadHistory(), 1000);
    }
  }

  updatePendingCount() {
    this.pendingCount = this.transactions.filter(t => t.status === 'PENDING').length;
  }
}