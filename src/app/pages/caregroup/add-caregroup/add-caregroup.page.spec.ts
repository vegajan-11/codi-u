import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddCaregroupPage } from './add-caregroup.page';

describe('AddCaregroupPage', () => {
  let component: AddCaregroupPage;
  let fixture: ComponentFixture<AddCaregroupPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AddCaregroupPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
