import { TestBed } from '@angular/core/testing';

import { ButtonReactiveService } from './button-reactive.service';

describe('ButtonReactiveService', () => {
  let service: ButtonReactiveService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ButtonReactiveService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
