export enum TourBookingRequestStatus {
    Pending = 0,
    Confirmed = 1,
    Rejected = 2,
    Cancelled = 3
}

export interface TourBookingRequestVM {
    id?: string;
    userId?: string;
    bookingReference?: string;

    // Tour information
    tourId: string;
    tourTitle: string;

    // Travel information
    travelDate: string;
    adultCount: number;
    childCount: number;

    // Customer information
    fullName: string;
    email: string;
    whatsappNumber: string;

    // Pricing information
    estimatedPrice: number;
    currency: string;

    // Request information
    status: TourBookingRequestStatus;
    createdAt: Date;
    updatedAt: Date;
}