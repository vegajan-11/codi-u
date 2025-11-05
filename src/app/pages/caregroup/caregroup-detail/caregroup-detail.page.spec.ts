import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CaregroupDetailPage } from './caregroup-detail.page';

describe('CaregroupDetailPage', () => {
  let component: CaregroupDetailPage;
  let fixture: ComponentFixture<CaregroupDetailPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CaregroupDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
