import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderAgainComponent } from './order-again.component';

describe('OrderAgainComponent', () => {
  let component: OrderAgainComponent;
  let fixture: ComponentFixture<OrderAgainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderAgainComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrderAgainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
