import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditCaregroupPage } from './edit-caregroup.page';

describe('EditCaregroupPage', () => {
  let component: EditCaregroupPage;
  let fixture: ComponentFixture<EditCaregroupPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(EditCaregroupPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
