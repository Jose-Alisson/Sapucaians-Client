import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RowOptionComponent } from './row-option.component';

describe('RowOptionComponent', () => {
  let component: RowOptionComponent;
  let fixture: ComponentFixture<RowOptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RowOptionComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RowOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
