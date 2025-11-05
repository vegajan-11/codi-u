import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CaregroupsPage } from './caregroups.page';

describe('CaregroupsPage', () => {
  let component: CaregroupsPage;
  let fixture: ComponentFixture<CaregroupsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CaregroupsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
