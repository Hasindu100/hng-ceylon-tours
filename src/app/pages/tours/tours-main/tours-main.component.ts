import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  DestroyRef,
  inject
} from '@angular/core';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterModule } from '@angular/router';
import { ToursService } from 'src/app/services/tours.service';

@Component({
  selector: 'app-tours-main',
  templateUrl: './tours-main.component.html',
  styleUrls: ['./tours-main.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
  ]
})
export class ToursMainComponent implements OnInit {

  private destroyRef = inject(DestroyRef);

  // Tour data
  tours: Tour[] = [];
  filteredTours: Tour[] = [];
  paginatedTours: Tour[] = [];

  // Loading state
  isLoading = true;
  loadError = '';

  // Filter properties
  searchTerm = '';
  selectedLocations: string[] = [];
  selectedTypes: string[] = [];
  selectedDurations: string[] = [];

  maxPrice = 500;
  priceLimit = 500;
  sortBy = 'popular';
  showFilters = false;

  // Hardcoded destinations
  locations = [
    { id: 'sigiriya', locationName: 'Sigiriya' },
    { id: 'kandy', locationName: 'Kandy' },
    { id: 'ella', locationName: 'Ella' },
    { id: 'galle', locationName: 'Galle' },
    { id: 'yala', locationName: 'Yala' }
  ];

  tourTypes: string[] = [];

  durations = [
    'Day tours',
    'Multi-day tours'
  ];

  // Pagination properties
  currentPage = 1;
  pageSize = 6;
  totalPages = 0;
  pageNumbers: number[] = [];
  startIndex = 0;
  endIndex = 0;

  constructor(private toursService: ToursService) {}

  ngOnInit(): void {
    this.getTours();
  }

  //#region Load tours

  getTours(): void {

    this.isLoading = true;
    this.loadError = '';

    this.toursService.getAllTours()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: (data: any[]) => {

          this.tours = data
            .filter(tour => tour.isActive === true)
            .map(tour => ({
              id: tour.id,
              slug: tour.slug || tour.id,
              name: tour.title,
              locations: tour.locations || [],
              type: tour.tourType?.tourType || '',
              duration: tour.days,
              description: tour.shortDescription || '',
              image: tour.tourImages?.[0]
                || 'assets/images/placeholder-image.jpg',
              price: tour.price,
              currency: tour.currency || 'USD',
              priceUnit: tour.priceUnit || 'person',
              rating: tour.rating || 0,
              reviews: tour.reviewCount || 0,
              bookingCount: tour.bookingCount || 0,
              isPrivateTour: tour.isPrivateTour ?? true
            }));

          this.getTourLocationData();
          // Get available tour types
          this.tourTypes = [...new Set(
            this.tours.map(tour => tour.type)
          )].filter(Boolean).sort();

          // Calculate maximum available price
          const previousLimit = this.priceLimit;

          this.priceLimit = Math.max(
            500,
            ...this.tours.map(tour =>
              Math.ceil(tour.price / 10) * 10
            )
          );

          if (this.maxPrice === previousLimit) {
            this.maxPrice = this.priceLimit;
          } else {
            this.maxPrice = Math.min(
              this.maxPrice,
              this.priceLimit
            );
          }

          this.applyFilters();

          this.isLoading = false;
          this.loadError = '';
        },

        error: (error) => {
          console.error('Error loading tours:', error);

          this.loadError = 'Unable to load tours.';
          this.isLoading = false;
        }
      });
  }

  //#endregion

  //#region Location methods

  getTourLocationData() {
    this.toursService.getTourLocations().subscribe((res: any) => {
      let tourLocations = res;
      this.tours.forEach((tour: Tour) => {
        var locationList: any[] = [];
        tour.locations.forEach((location: any) => {
          location = this.getLocationName(location, tourLocations);
          locationList.push(location);
        });
        tour.locations = locationList;
      })
    })
  }

  getLocationName(id: string, locations: any[]): string {
    return locations.find(
      location => location.id === id
    )?.locationName || id;
  }

  getLocationNames(ids: string[]): string {

    return ids.map(id =>
      this.getLocationName(id, this.locations)
    ).join(', ');
  }

  //#endregion

  //#region Filter methods

  applyFilters(): void {

    const search = this.searchTerm.trim().toLowerCase();

    this.filteredTours = this.tours.filter(tour => {

      const matchesSearch = [
        tour.name,
        tour.type,
        ...tour.locations
      ].some(value =>
        value.toLowerCase().includes(search)
      );

      const matchesLocation =
        !this.selectedLocations.length ||
        tour.locations.some(location =>
          this.selectedLocations.includes(location.toLowerCase())
        );

      const matchesType =
        !this.selectedTypes.length ||
        this.selectedTypes.includes(tour.type);

      const duration = tour.duration === 1
        ? 'Day tours'
        : 'Multi-day tours';

      const matchesDuration =
        !this.selectedDurations.length ||
        this.selectedDurations.includes(duration);

      const matchesPrice = tour.price <= this.maxPrice;

      return matchesSearch &&
             matchesLocation &&
             matchesType &&
             matchesDuration &&
             matchesPrice;
    });

    this.sortTours();

    this.currentPage = 1;
    this.updatePagination();
  }

  toggleFilter(
    category: 'location' | 'type' | 'duration',
    value: string
  ): void {

    const selected = category === 'location'
      ? this.selectedLocations
      : category === 'type'
        ? this.selectedTypes
        : this.selectedDurations;

    const index = selected.indexOf(value);

    if (index === -1) {
      selected.push(value);
    } else {
      selected.splice(index, 1);
    }

    this.applyFilters();
  }

  clearFilters(): void {

    this.searchTerm = '';
    this.selectedLocations = [];
    this.selectedTypes = [];
    this.selectedDurations = [];
    this.maxPrice = this.priceLimit;
    this.sortBy = 'popular';

    this.applyFilters();
  }

  get activeFilterCount(): number {

    return this.selectedLocations.length +
           this.selectedTypes.length +
           this.selectedDurations.length +
           (this.maxPrice < this.priceLimit ? 1 : 0);
  }

  //#endregion

  //#region Sorting

  sortTours(): void {

    switch (this.sortBy) {

      case 'price-low':
        this.filteredTours.sort(
          (a, b) => a.price - b.price
        );
        break;

      case 'price-high':
        this.filteredTours.sort(
          (a, b) => b.price - a.price
        );
        break;

      case 'duration':
        this.filteredTours.sort(
          (a, b) => a.duration - b.duration
        );
        break;

      case 'rating':
        this.filteredTours.sort(
          (a, b) => b.rating - a.rating
        );
        break;

      default:
        this.filteredTours.sort(
          (a, b) => b.bookingCount - a.bookingCount
        );
        break;
    }
  }

  //#endregion

  //#region Pagination

  updatePagination(): void {

    this.totalPages = Math.ceil(
      this.filteredTours.length / this.pageSize
    );

    this.pageNumbers = Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );

    const start = (this.currentPage - 1) * this.pageSize;

    this.paginatedTours = this.filteredTours.slice(
      start,
      start + this.pageSize
    );

    this.startIndex = this.filteredTours.length
      ? start + 1
      : 0;

    this.endIndex = Math.min(
      start + this.pageSize,
      this.filteredTours.length
    );
  }

  changePage(page: number): void {

    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  nextPage(): void {
    this.changePage(this.currentPage + 1);
  }

  previousPage(): void {
    this.changePage(this.currentPage - 1);
  }

  //#endregion
}

export interface Tour {
  id: string;
  slug: string;
  name: string;
  locations: string[];
  type: string;
  duration: number;
  description: string;
  image: string;
  price: number;
  currency: string;
  priceUnit: string;
  rating: number;
  reviews: number;
  bookingCount: number;
  isPrivateTour: boolean;
}