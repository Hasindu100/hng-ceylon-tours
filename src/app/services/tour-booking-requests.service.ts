import { Injectable, inject } from '@angular/core';
import {
    Firestore,
    collection,
    addDoc,
    serverTimestamp,
    doc,
    setDoc
} from '@angular/fire/firestore';
import { TourBookingRequestStatus, TourBookingRequestVM } from '../models/TourBookingRequest';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environment';
import { firstValueFrom } from 'rxjs';
import { TourBookingResponse } from '../models/tour-booking-response.model';
import { Auth } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root',
})
export class TourBookingRequestsService {
  private firestore = inject(Firestore);
  private readonly collectionName = 'tourBookingRequests';

  private auth = inject(Auth);
  private http = inject(HttpClient);
  private apiUrl = `${environment.server2Url}api/tour-booking-requests`;

  async createBookingRequest(data: TourBookingRequestVM): Promise<TourBookingRequestVM> {
    await this.auth.authStateReady();
    const user = this.auth.currentUser;

    if (!user) {
        throw new Error('User is not authenticated');
    }

    const token = await user.getIdToken();

    const response = await firstValueFrom(
      this.http.post<TourBookingResponse>(this.apiUrl, data, {headers: {Authorization: `Bearer ${token}`}})
    );
    return response.data;
  }

  // async createBookingRequest(request: TourBookingRequestVM): Promise<any> {
  //   const collectionRef = collection(
  //       this.firestore,
  //       this.collectionName
  //   );

  //   const docRef = doc(collectionRef);

  //   const bookingReference = `GCC-TR-${docRef.id.toUpperCase()}`;

  //   const requestData = {
  //     ...request,
  //     bookingReference: bookingReference,
  //     status: TourBookingRequestStatus.Pending,
  //     createdAt: serverTimestamp(),
  //     updatedAt: serverTimestamp()
  //   }

  //   await setDoc(docRef, requestData);
  //   return {
  //     id: docRef.id,
  //     ...requestData
  //   };
  // }
}
