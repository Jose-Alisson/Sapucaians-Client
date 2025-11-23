import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AtributesManagerComponent } from './atributes-manager.component';

describe('AtributesManagerComponent', () => {
  let component: AtributesManagerComponent;
  let fixture: ComponentFixture<AtributesManagerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AtributesManagerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AtributesManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
