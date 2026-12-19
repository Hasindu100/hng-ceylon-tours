import { TestBed } from '@angular/core/testing';

import { TourBookingRequestsService } from './tour-booking-requests.service';

describe('TourBookingRequestsService', () => {
  let service: TourBookingRequestsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TourBookingRequestsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
