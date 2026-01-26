import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Transaction, RewardItem, RedemptionRequest, RedemptionResponse, RedemptionHistory, Customer } from '../models/api-models';

@Injectable({
  providedIn: 'root'
})
export class RewardApiService {

  private baseUrl = 'http://localhost:9090/api/v1';

  // Context Variables (Public so components can access them)
  public customerId = 0; 
  public cardNumber = ""; 

  constructor(private http: HttpClient) { 
    const storedCust = sessionStorage.getItem('activeCustomerId');
    const storedCard = sessionStorage.getItem('activeCardNumber');

    if (storedCust) this.customerId = Number(storedCust);
    if (storedCard) this.cardNumber = storedCard;
  }

  // --- Helper to update context ---
  setCustomerContext(custId: number, cardNum: string) {
    this.customerId = custId;
    this.cardNumber = cardNum;

    sessionStorage.setItem('activeCustomerId', custId.toString());
    sessionStorage.setItem('activeCardNumber', cardNum);
  }
  
  getAllCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.baseUrl}/allCustomer`);
  }

  getCustomerById(custId: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.baseUrl}/${custId}`);
  }

  // Add Customer
  addCustomer(customerData: any): Observable<string> {
    return this.http.post(`${this.baseUrl}/add`, customerData, { responseType: 'text' });
  }

  // Soft Delete Customer
  deleteCustomer(custId: number): Observable<string> {
    return this.http.put(`${this.baseUrl}/${custId}`, {}, { responseType: 'text' });
  }

  // Reactivate Customer
  activateCustomer(custId: number): Observable<string> {
    return this.http.put(`${this.baseUrl}/activate/${custId}`, {}, { responseType: 'text' });
  }

  // Add Credit Card
  addCreditCard(customerId: number, cardData: any): Observable<string> {
    return this.http.post(`${this.baseUrl}/${customerId}/cards`, cardData, { responseType: 'text' });
  }

  // Soft Delete Credit Card
  deleteCard(cardNumber: string): Observable<string> {
    return this.http.put(`${this.baseUrl}/delete/${cardNumber}`, {}, { responseType: 'text' });
  }

  // Get Transaction History (Matches TransactionAPI.java)
  getTransactions(cardNum: string): Observable<Transaction[]> {
    // Uses the new endpoint: /api/v1/cards/{cardNumber}/transactions
    return this.http.get<Transaction[]>(`${this.baseUrl}/cards/${cardNum}/transactions`);
  }

  // Process a Single Transaction (For the "Process" button)
  processTransaction(cardNum: string, txnData: any): Observable<any> {
    // Assuming backend endpoint: POST /api/v1/{cardNumber}/transaction
    return this.http.post(`${this.baseUrl}/${cardNum}/transaction`, txnData);
  }

  // Process Batch (Send List instead of Single)
  processBatch(cardNum: string, txns: any[]): Observable<any> {
    return this.http.post(`${this.baseUrl}/${cardNum}/transactions/batch`, txns);
  }

  getCatalog(): Observable<RewardItem[]> {
    return this.http.get<RewardItem[]>(`${this.baseUrl}/rewards/catalog`);
  }

  redeemPoints(cardNum: string, request: RedemptionRequest): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/cards/${cardNum}/redeem`, request);
  }

  getHistory(): Observable<RedemptionHistory[]> {
    const url = `${this.baseUrl}/customers/${this.customerId}/cards/${this.cardNumber}/redemptions/history`;
    return this.http.get<RedemptionHistory[]>(url);
  }
}