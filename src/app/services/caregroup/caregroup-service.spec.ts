import { TestBed } from '@angular/core/testing';

import { CaregroupService } from './caregroup-service';

describe('CaregroupService', () => {
  let service: CaregroupService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CaregroupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
