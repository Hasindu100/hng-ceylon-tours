import { Injectable } from '@angular/core';
import { addDoc, collection, doc, Firestore, getDoc, query, serverTimestamp, updateDoc, where } from '@angular/fire/firestore';
import { collectionData } from 'rxfire/firestore';
import { LoaderService } from './loader.service';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environment';
import { firstValueFrom } from 'rxjs';
import { BookingVM } from '../models/BookingVM';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  showDateTimeEditPopup: boolean = false;
  bookingId: any;
  private bookingApiUrl = `${environment.server2Url}bookings`;
  
  constructor(private fs: Firestore, 
    private loaderService: LoaderService,
    private http: HttpClient) { }

  // saveBooking(bookingData: any) {
  //   let bookingCollection = collection(this.fs, 'bookings');
  //   return this.loaderService.trackPromise(() => addDoc(bookingCollection, bookingData));
  // }

  saveBooking(bookingData: any) {
    return firstValueFrom(this.http.post<{id: string}>(this.bookingApiUrl, bookingData));
  }

  getBookingDetailsById(id: any) {
    let bookingDoc = doc(this.fs, `bookings/${id}`);
    return this.loaderService.trackPromise(() => getDoc(bookingDoc));
  }

  // getBookingDetailsById(id: any) {
  //   return firstValueFrom(this.http.get<BookingVM>(`${this.bookingApiUrl}/${id}`));
  // }

  getBookingDetailsByUserId(userId: any) {
    let bookingCollection = collection(this.fs, 'bookings');
    const q = query(bookingCollection, where('userId', '==', userId));
    return this.loaderService.trackObservable(() => collectionData(q, {idField: 'id'}));
  }

  // getBookingDetailsByUserId(userId: any) {
  //   return this.http.get<BookingVM[]>(this.bookingApiUrl);
  // }

  // updateBookingStatus(bookingId: any, status: number) {
  //   let bookingDoc = doc(this.fs, `bookings/${bookingId}`);
  //   return this.loaderService.trackPromise(() => updateDoc(bookingDoc, {
  //     status: status,
  //     paidAt: serverTimestamp()
  //   }));
  // }

  updateBookingStatus(bookingId: any, status: number) {
    return firstValueFrom(
      this.http.patch(`${this.bookingApiUrl}/${bookingId}/status`, {
        status}
      )
    );
  }

  // updatePaymentOption(bookingId: any, paymentOption: number) {
  //   let bookingDoc = doc(this.fs, `bookings/${bookingId}`);
  //   return this.loaderService.trackPromise(() => updateDoc(bookingDoc, {
  //     paymentOption: paymentOption,
  //     updatedAt: serverTimestamp()
  //   }));
  // }

  updatePaymentOption(bookingId: any, paymentOption: number) {
    return firstValueFrom(
      this.http.patch(`${this.bookingApiUrl}/${bookingId}/payment-option`, {
        paymentOption
      })
    );
  }

  // updateBookingPaymentData(bookingId: any, paymentData: any) {
  //   let bookingDoc = doc(this.fs, `bookings/${bookingId}`);
  //   return this.loaderService.trackPromise(() => updateDoc(bookingDoc, {
  //     ...paymentData
  //   }));
  // }

  updateBookingPaymentData(bookingId: any, paymentData: any) {
    return firstValueFrom(
      this.http.patch(`${this.bookingApiUrl}/${bookingId}/payment-data`,
        paymentData
      )
    );
  }

  // updatePickupDateAndTime(bookingId: any, pickupData: any) {
  //   let bookingDoc = doc(this.fs, `bookings/${bookingId}`);
  //   return this.loaderService.trackPromise(() => updateDoc(bookingDoc, {
  //     ...pickupData
  //   }));
  // }

  updatePickupDateAndTime(bookingId: any, pickupData: any) {
    return firstValueFrom(
      this.http.patch(`${this.bookingApiUrl}/${bookingId}/pickup`,
        pickupData
      )
    );
  }
}
