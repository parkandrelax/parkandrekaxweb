import type { CrudRepository } from "@/lib/data/repositories/types";
import type {
  Booking,
  BookingFilter,
  CreateBookingInput,
  CreateCustomerInput,
  CreateLocationInput,
  CreatePaymentInput,
  CreateSpotInput,
  CreateStaffInput,
  Customer,
  CustomerFilter,
  DashboardMetrics,
  DashboardQuery,
  LocationFilter,
  ParkingLocation,
  ParkingSpot,
  Payment,
  PaymentFilter,
  Staff,
  StaffFilter,
  SpotFilter,
  UpdateBookingInput,
  UpdateCustomerInput,
  UpdateLocationInput,
  UpdatePaymentInput,
  UpdateSpotInput,
  UpdateStaffInput,
} from "@/lib/data/types";

export type CustomersRepository = CrudRepository<
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerFilter
>;

export type LocationsRepository = CrudRepository<
  ParkingLocation,
  CreateLocationInput,
  UpdateLocationInput,
  LocationFilter
>;

export type SpotsRepository = CrudRepository<
  ParkingSpot,
  CreateSpotInput,
  UpdateSpotInput,
  SpotFilter
>;

export type BookingsRepository = CrudRepository<
  Booking,
  CreateBookingInput,
  UpdateBookingInput,
  BookingFilter
>;

export type PaymentsRepository = CrudRepository<
  Payment,
  CreatePaymentInput,
  UpdatePaymentInput,
  PaymentFilter
>;

export type StaffRepository = CrudRepository<
  Staff,
  CreateStaffInput,
  UpdateStaffInput,
  StaffFilter
>;

/** Read-only aggregate; not CRUD. */
export interface DashboardRepository {
  getMetrics(query?: DashboardQuery): Promise<DashboardMetrics>;
}

/**
 * The full data layer surfaced to the app. `lib/data/index.ts` returns one of
 * these — a mock bundle or an api bundle — selected by env flag.
 */
export interface DataLayer {
  customers: CustomersRepository;
  locations: LocationsRepository;
  spots: SpotsRepository;
  bookings: BookingsRepository;
  payments: PaymentsRepository;
  staff: StaffRepository;
  dashboard: DashboardRepository;
}
