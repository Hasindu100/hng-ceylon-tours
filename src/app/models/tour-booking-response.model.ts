import { TourBookingRequestVM } from "./TourBookingRequest";

export interface TourBookingResponse {
    success: boolean;
    data: TourBookingRequestVM;
    message: string;
}