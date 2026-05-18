import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;
  constructor(private http: HttpClient) {}

  getProfile()      { return this.http.get<any>(`${this.base}/profile`); }
  getSalesOrders()  { return this.http.get<any>(`${this.base}/sales-orders`); }
  getOverallSales() { return this.http.get<any>(`${this.base}/overall-sales`); }
  getAging()        { return this.http.get<any>(`${this.base}/aging`); }
  getInvoices()     { return this.http.get<any>(`${this.base}/invoices`); }
  getDeliveries()   { return this.http.get<any>(`${this.base}/deliveries`); }
  getInquiries()    { return this.http.get<any>(`${this.base}/inquiries`); }
  getMemos()        { return this.http.get<any>(`${this.base}/memos`); }
  getForms()        { return this.http.get<any>(`${this.base}/forms`); }
  getFormPdf(vbeln: string) { return this.http.get<any>(`${this.base}/forms?vbeln=${vbeln}`); }
}
