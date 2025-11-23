import { AfterViewInit, ChangeDetectorRef, Component, DestroyRef, effect, ElementRef, Inject, inject, OnDestroy, OnInit, PLATFORM_ID, QueryList, signal, ViewChild, viewChild, ViewChildren } from '@angular/core';
import { ProductService } from '../../shared/services/product/product.service';
import { debounceTime, from, groupBy, map, mergeMap, Observable, of, pipe, tap, toArray } from 'rxjs';
import { AsyncPipe, CommonModule, CurrencyPipe, isPlatformBrowser, JsonPipe } from '@angular/common';
import { CartService } from '../../shared/services/cart/cart.service';
import { SidebarComponent } from "../../shared/comp/sidebar/sidebar.component";
import { ModalComponent } from "../../shared/comp/modal/modal.component";
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { GLOBAL_STORE } from '../../core/tokens/global-store.tokens';
import { AtributesComponent } from "../../shared/comp/atributes/atributes.component";
import { AtributesManagerComponent } from "../../shared/comp/form/atributes-manager/atributes-manager.component";
import { ConectorService } from '../../shared/services/conector/conector.service';
import { FormatHoursPipe } from "../../shared/pipes/formatHours/format-hours.pipe";
import { OrderAgainComponent } from "../../shared/comp/order-again/order-again.component";

@Component({
  selector: 'app-client',
  imports: [AsyncPipe, CurrencyPipe, SidebarComponent, ModalComponent, CommonModule, ReactiveFormsModule, AtributesManagerComponent, AtributesComponent, FormatHoursPipe, OrderAgainComponent],
  templateUrl: './client.component.html',
  styleUrl: './client.component.scss'
})
export class ClientComponent implements OnInit, AfterViewInit {

  private pServices = inject(ProductService)
  protected cartService = inject(CartService)
  protected router = inject(Router)
  private form = inject(FormBuilder)
  private destroyRef = inject(DestroyRef);
  private con = inject(ConectorService)
  private store = inject(GLOBAL_STORE)

  products$: Observable<any[]> = of()

  categorys$: Observable<any[]> = of()

  protected total = 0
  protected subtotal = signal(0)
  protected counter = 1

  protected open = false

  protected time: any

  protected productForm = this.form.group({
    product: this.form.control<any | null>(null),
    quantity: this.form.control<number>(1),
    atributes: this.form.control<any[]>([]),
    observation: this.form.control<string>('', [Validators.maxLength(150)])
  })

  protected search = this.form.control<string>('')

  @ViewChildren('add') protected addC?: QueryList<AtributesComponent>
  @ViewChildren('pModal') modal?: QueryList<ModalComponent>

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    effect(() => {
      this.total = this.cartService.total()
      this.open = this.con.open()
      this.time = this.con.time()
    })

    this.productForm.valueChanges.pipe(takeUntilDestroyed()).subscribe(data => {
      this.subtotal.set(((data.product?.price || 0) + (data.atributes?.reduce((acc, at) => acc + at?.price, 0) || 0)) * (data?.quantity || 0))
    })


    this.router.events.subscribe(data => {

    })
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const fCategory = pipe(
        mergeMap((p: any) => from(p)),
        groupBy((p: any) => p.category),
        mergeMap(group$ =>
          group$.pipe(
            toArray(),
            map(products => ({ category: group$.key, products }))
          )
        ),
        toArray()
      )

      this.products$ = this.pServices.getAll().pipe(fCategory)

      this.search.valueChanges.pipe(debounceTime(400)).subscribe(data => {
        this.products$ = this.pServices.search(data || '').pipe(fCategory)

        this.categorys$ = this.products$.pipe(
          map(products => [...new Set(products.map(p => p.category))])
        )
      })

      this.categorys$ = this.products$.pipe(
        map(products => [...new Set(products.map(p => p.category))])
      )

    }
  }

  ngOnInit(): void { }

  protected add() {
    let r = true

    this.addC?.forEach(addC => {
      if (addC.select.length < addC.manager().min) {
        r = false
        addC.active = true
      } else {
        addC.active = false
      }
    })

    if (r && this.productForm.valid) {
      this.cartService.add(this.productForm.value)
      this.modal?.forEach(m => {
        m.close()
      })
    }
  }

  @ViewChildren('categoriaSection', { read: ElementRef }) secoes!: QueryList<ElementRef>;

  protected scrollParaCategoria(categoria: string) {
    const el = document.getElementById("categoria-" + categoria);
    if (el) {
      const yOffset = -80; // por exemplo, 80px acima
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;

      window.scrollTo({
        top: y,
        behavior: 'smooth'
      });
    }
  }

  protected setProductToForm(product: any) {
    this.productForm.patchValue({
      product: product
    })
  }

  //No modal ele diminui a quantidade do item que o cliente quer
  protected decrement() {
    if ((this.productForm.controls.quantity.value || 0) > 1) {
      this.productForm.patchValue({
        quantity: (this.productForm.controls.quantity.value || 0) - 1
      })
    }
  }

  //No modal ele aumenta a quantidade do item que o cliente quer
  protected increment() {
    if ((this.productForm.controls.quantity.value || 0) < 9) {
      this.productForm.patchValue({
        quantity: (this.productForm.controls.quantity.value || 0) + 1
      })
    }
  }

  getAttributeList(attrs: any) {
    return attrs?.map((attr: any) => attr.name)?.join(', ')
  }

  getAmountValue(amount: any) {
    return ((amount.product.price || 0) + (amount.atributes?.reduce((acc: any, at: any) => acc + at.price, 0) || 0)) * (amount.quantity || 0)
  }

  protected clean() {
    this.productForm.setValue({
      product: null,
      quantity: 1,
      atributes: [],
      observation: ""
    })
  }

  confirm() {
    this.router.navigate(["/confirm"], {
      queryParamsHandling: "merge"
    })
  }

  recarregarPagina() {
    window.location.reload();
  }
}
