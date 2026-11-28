import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { Tour } from 'src/app/models/tour';
import { ToursService } from 'src/app/services/tours.service';
import { TourBookingRequestStatus, TourBookingRequestVM } from 'src/app/models/TourBookingRequest';
import { TourBookingRequestsService } from 'src/app/services/tour-booking-requests.service';
import { Auth } from '@angular/fire/auth';
import { CommonModule } from '@angular/common';
import { GalleryComponent } from 'src/app/sections/gallery/gallery.component';
import { FormsModule } from '@angular/forms';

interface TourHighlight {
  name: string;
}

interface TourImage {
  src: string;
  alt: string;
}

@Component({
  selector: 'app-tours-single',
  templateUrl: './tours-single.component.html',
  styleUrls: ['./tours-single.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    GalleryComponent,
  ]
})
export class ToursSingleComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private toursService = inject(ToursService);
  private bookingService = inject(TourBookingRequestsService);
  private auth = inject(Auth);
  private title = inject(Title);
  private meta = inject(Meta);

  private subscription?: Subscription;
  private requestId = 0;

  tour: Tour | null = null;
  images: string[] = [];

  isLoading = true;
  loadError = '';

  minDate = this.getToday();
  travelDate = '';

  adultCount = 1;
  childCount = 0;

  fullName = '';
  email = '';
  whatsappNumber = '';

  isSubmitting = false;
  bookingReference: any = '';
  bookingError = '';

  ngOnInit(): void {
    this.subscription = this.route.paramMap.subscribe(params => {
      this.loadTour(params.get('id'));
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.requestId++;
  }

  async loadTour(id: string | null): Promise<void> {

    const requestId = ++this.requestId;

    this.isLoading = true;
    this.loadError = '';
    this.tour = null;
    this.images = [];
    this.resetBookingForm();

    try {
      if (!id) {
        this.loadError = 'Tour not found.';
        return;
      }

      const snapshot = await this.toursService.getTourDetailsById(id);

      if (requestId !== this.requestId) return;

      const data = snapshot.data() as Tour | undefined;

      if (!data || data.isActive === false) {
        this.loadError = 'This tour is currently unavailable.';
        return;
      }

      this.tour = { ...data, id: snapshot.id };
      this.images = data.tourImages ?? [];
      this.adultCount = Math.max(1, data.minGuests ?? 1);

      this.updateSeo();

    } catch (error) {
      if (requestId !== this.requestId) return;

      console.error(error);
      this.loadError = 'Unable to load tour details.';

    } finally {
      if (requestId === this.requestId) {
        this.isLoading = false;
      }
    }
  }

  get durationLabel(): string {

    if (!this.tour) return '';

    const { days, nights, hours } = this.tour;

    if (days > 1) {
      return nights
        ? `${days} days / ${nights} nights`
        : `${days} days`;
    }

    return hours
      ? `${hours} ${hours === 1 ? 'hour' : 'hours'}`
      : days === 1 ? '1 day' : 'Flexible duration';
  }

  get discountPercentage(): number {

    const price = this.tour?.price ?? 0;
    const original = this.tour?.originalPrice ?? 0;

    return original > price
      ? Math.round((1 - price / original) * 100)
      : 0;
  }

  get totalGuests(): number {
    return this.adultCount + this.childCount;
  }

  get estimatedPrice(): number {

    if (!this.tour) return 0;

    return this.tour.priceUnit === 'person'
      ? this.tour.price * this.totalGuests
      : this.tour.price;
  }

  get isBookingSubmitted(): boolean {
    return !!this.bookingReference;
  }

  get normalizedPhone(): string {
    return this.whatsappNumber.replace(/[\s()-]/g, '');
  }

  get isEmailValid(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim());
  }

  get isWhatsappValid(): boolean {
    return /^\+[1-9]\d{6,14}$/.test(this.normalizedPhone);
  }

  get isBookingValid(): boolean {

    const t = this.tour;

    return !!t?.id &&
      t.isActive !== false &&
      /^\d{4}-\d{2}-\d{2}$/.test(this.travelDate) &&
      this.travelDate >= this.minDate &&
      Number.isInteger(this.adultCount) &&
      Number.isInteger(this.childCount) &&
      this.adultCount >= 1 &&
      this.childCount >= 0 &&
      this.totalGuests >= t.minGuests &&
      this.totalGuests <= t.maxGuests &&
      this.fullName.trim().length >= 2 &&
      this.fullName.trim().length <= 100 &&
      this.email.trim().length <= 254 &&
      this.isEmailValid &&
      this.isWhatsappValid &&
      Number.isFinite(this.estimatedPrice) &&
      this.estimatedPrice >= 0;
  }

  changeGuests(type: 'adult' | 'child', change: number): void {

    if (!this.tour || this.isSubmitting) return;

    if (change > 0 && this.totalGuests >= this.tour.maxGuests) {
      return;
    }

    if (type === 'adult') {
      this.adultCount = Math.max(1, this.adultCount + change);
    } else {
      this.childCount = Math.max(0, this.childCount + change);
    }
  }

  async requestBooking(): Promise<void> {

    this.minDate = this.getToday();

    if (!this.tour?.id || !this.isBookingValid ||
        this.isSubmitting || this.isBookingSubmitted) return;

    this.isSubmitting = true;
    this.bookingError = '';

    const requestId = this.requestId;
    const now = new Date();

    const request: TourBookingRequestVM = {
      tourId: this.tour.id,
      tourTitle: this.tour.title,
      travelDate: this.travelDate,
      adultCount: this.adultCount,
      childCount: this.childCount,
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      whatsappNumber: this.normalizedPhone,
      estimatedPrice: this.estimatedPrice,
      currency: this.tour.currency,
      status: TourBookingRequestStatus.Pending,
      createdAt: now,
      updatedAt: now
    };

    try {
      await this.auth.authStateReady();

      if (requestId !== this.requestId) return;

      const user = this.auth.currentUser;

      if (!user) {
        this.bookingError = 'Please sign in before requesting a booking.';
        return;
      }

      request.userId = user.uid;

      const reference =
        await this.bookingService.createBookingRequest(request);

      if (requestId !== this.requestId) return;

      this.bookingReference = reference?.bookingReference;
      this.scrollToBookingForm();

    } catch (error) {
      if (requestId !== this.requestId) return;

      console.error(error);
      this.bookingError = 'Unable to submit your request. Please try again.';

    } finally {
      if (requestId === this.requestId) {
        this.isSubmitting = false;
      }
    }
  }

  resetBookingForm(): void {

    this.travelDate = '';
    this.adultCount = Math.max(1, this.tour?.minGuests ?? 1);
    this.childCount = 0;

    this.fullName = '';
    this.email = '';
    this.whatsappNumber = '';

    this.bookingReference = '';
    this.bookingError = '';
    this.isSubmitting = false;
  }

  scrollToBookingForm(): void {
    if (typeof document !== 'undefined') {
      document.getElementById('booking-section')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  retryLoadTour(): void {
    this.loadTour(this.route.snapshot.paramMap.get('id'));
  }

  private getToday(): string {
    return new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
  }

  private updateSeo(): void {

    if (!this.tour) return;

    const t = this.tour;
    const title = t.seo?.title || `${t.title} | GetCeylonCab`;
    const description = t.seo?.description || t.shortDescription;

    this.title.setTitle(title);

    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });

    if (this.images.length) {
      this.meta.updateTag({
        property: 'og:image',
        content: this.images[0]
      });
    } else {
      this.meta.removeTag("property='og:image'");
    }

    if (t.seo?.keywords?.length) {
      this.meta.updateTag({
        name: 'keywords',
        content: t.seo.keywords.join(', ')
      });
    } else {
      this.meta.removeTag("name='keywords'");
    }
  }
}
