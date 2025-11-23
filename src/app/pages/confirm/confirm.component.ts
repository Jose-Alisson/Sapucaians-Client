import { AfterViewInit, Component, effect, inject, OnInit, signal, TemplateRef, ViewChild } from '@angular/core';
import { InputComponent } from "../../shared/comp/form/input/input.component";
import { DropdownComponent } from "../../shared/comp/dropdown/dropdown.component";
import { AbstractControl, FormArray, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { CartService } from '../../shared/services/cart/cart.service';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { AsyncPipe, CurrencyPipe, LowerCasePipe } from '@angular/common';
import { ValidateComponent } from "../../shared/comp/validate/validate.component";
import { GLOBAL_STORE } from '../../core/tokens/global-store.tokens';
import { profile } from 'console';
import { environment } from '../../../environments/environment';
import { LocalityService } from '../../shared/services/locality/locality.service';
import { map, Observable, of } from 'rxjs';
import { DropdownRowComponent } from "../../shared/comp/dropdown-row/dropdown-row.component";
import { RowOptionComponent } from "../../shared/comp/row-option/row-option.component";
import { ModalComponent } from "../../shared/comp/modal/modal.component";
import { ConectorService } from '../../shared/services/conector/conector.service';
import { DateTime } from 'luxon';
import { ButtonReactiveService } from '../../shared/services/buttonReactive/button-reactive.service';

@Component({
  selector: 'app-confirm',
  imports: [InputComponent, DropdownComponent, ReactiveFormsModule, CurrencyPipe, ValidateComponent, DropdownRowComponent, RowOptionComponent, AsyncPipe, ModalComponent, LowerCasePipe],
  templateUrl: './confirm.component.html',
  styleUrl: './confirm.component.scss'
})
export class ConfirmComponent implements AfterViewInit{

  private http = inject(HttpClient)

  private form = inject(FormBuilder)
  private connector = inject(ConectorService)
  protected cartService = inject(CartService)
  protected localityService = inject(LocalityService)
  protected store = inject(GLOBAL_STORE)
  protected router = inject(Router)
  protected route = inject(ActivatedRoute)
  protected buttonReactive = inject(ButtonReactiveService)

  protected open = false
  protected total = 0
  protected localities$: Observable<any> = of()
  protected deliveryValue = signal(0)

  @ViewChild('mConfirm') modalConfirm!: ModalComponent

  protected orderId: number | null = null

  protected pessoalForm = this.form.group({
    name: this.form.control<string>('', { validators: [Validators.required, Validators.maxLength(150)] }),
    cellphone: this.form.control<string>('', [Validators.required])
  })

  protected addressForm = this.form.group({
    localidade: this.form.control<string | null>(null, [Validators.required]),
    rua: this.form.control<string>('', [Validators.required, Validators.maxLength(255)]),
    numero: this.form.control<string>(''),
    deliveryValue: this.form.control<number>(0),
    referencePoint: this.form.control<string | null>(null)
  })

  protected paymentForm = this.form.group({
    method: this.form.control<string>('', [Validators.required]),
    value: this.form.control<number>(0, [requiredHightValue(() => this.total)])
  })

  protected deliveryMethod: 'pickup' | 'delivery' = 'pickup'

  methodText: any = {
    money: "Dinheiro",
    card: "Cartão",
    pix: "Pix"
  }


  constructor() {

    effect(() => {
      this.total = this.cartService.total() + this.deliveryValue()
      this.paymentForm.updateValueAndValidity()
      this.open = this.connector.open()
    })

    let store = this.store()
    let pf = store?.['profile']
    let a = store?.['address']
    let p = store?.['payment']

    if (pf) {
      this.pessoalForm.patchValue({ ...pf })
    }

    if (a) {
      this.deliveryMethod = 'delivery'
      this.addressForm.patchValue({ ...a })
      this.deliveryValue.set(a.deliveryValue)
    }

    if (p) {
      this.paymentForm.patchValue({ ...p })
    }

    this.localities$ = this.localityService.getAll().pipe(map(l => l.sort((a, b) => a.name.localeCompare(b.name))))

    this.addressForm.controls.deliveryValue.valueChanges.subscribe(data => {
      this.deliveryValue.set(data || 0)
    })

    this.paymentForm.controls.method.valueChanges.subscribe(data => {
      this.paymentForm.controls.value.updateValueAndValidity()
    })

    if (this.cartService.cart().length === 0) {
      this.router.navigate(['./store'])
      return
    }

    this.route.queryParamMap.subscribe(data => {
      const id = data.get("order_id")
      console.log(id)
      this.orderId = parseInt(id || "0")
    })
  }


  ngAfterViewInit(): void {
    this.buttonReactive.setActive("create")
    console.log("create:", this.buttonReactive.get("create"))
  }


  setMethod(method: 'pickup' | 'delivery') {
    this.deliveryMethod = method

    if (method === "pickup") {
      this.addressForm.reset()
    }

    this.paymentForm.updateValueAndValidity()
  }

  confirm() {
    let constrols = this.paymentForm.controls
    let value = constrols.method.value?.toLowerCase() === 'money' ? constrols.value.value : this.total

    let order = {
      amounts: this.cartService.cart(),
      profile: this.pessoalForm.value,
      address: this.deliveryMethod === 'delivery' ? this.addressForm.value : null,
      payment: { ...this.paymentForm.value, value: value }
    }

    console.log("create:", this.buttonReactive.get("create"))

    console.log(this.store())

    if (this.correct() && this.buttonReactive.get("create")) {
      this.buttonReactive.setDesactive("create")

      this.http.post<any>(`${environment.PEDIDOS_URL}/orders/create`, order).subscribe({
        next: (data) => {
          console.log(data)
          // alert("✅ Pedido feito com sucesso! 🍕\nconfirmação automatica no WhatsApp")
          this.cleanAll()

          const ids = JSON.parse(localStorage.getItem("ids") || "[]")
          ids.push(data.id)
          localStorage.setItem("ids", JSON.stringify(ids))

          this.connector.registerOrdersWorkers([data])

          this.send = () => {
            this.enviarPedidoWhatsApp(data, '5581992083096')
            this.router.navigate(['/store'])
          }

          this.modalConfirm.toogleActive()

           this.buttonReactive.setActive("create")
        }, complete: () => {
          this.buttonReactive.setActive("create")
        },
      })
    }
  }

  updateOrder() {
    let constrols = this.paymentForm.controls
    let value = constrols.method.value?.toLowerCase() === 'money' ? constrols.value.value : this.total

    let order = {
      id: this.orderId,
      amounts: this.cartService.cart(),
      profile: this.pessoalForm.value,
      address: this.deliveryMethod === 'delivery' ? this.addressForm.value : null,
      payment: { ...this.paymentForm.value, value: value }
    }

    if (this.correct()) {
      this.http.put<any>(`${environment.PEDIDOS_URL}/orders/${this.orderId}/update`, order).subscribe(data => {
        console.log(data)
        // alert("✅ Pedido feito com sucesso! 🍕\nconfirmação automatica no WhatsApp")
        this.cleanAll()

        this.send = () => {
          this.enviarPedidoWhatsApp(data, '5581992083096')
          this.router.navigate(['/store'])
        }

        this.modalConfirm.toogleActive()
      })
    }
  }

  protected navigate() {
    this.router.navigate(['/store'])
  }

  protected correct() {
    let pf = this.pessoalForm.valid
    let a = this.deliveryMethod === "delivery" ? this.addressForm.valid : true
    //let p = this.paymentForm.controls.method.value === "Dinheiro" ? this.paymentForm.valid : this.paymentForm.controls.method.valid
    let p = this.paymentForm.valid

    return pf && a && p
  }

  back() {
    this.store.set(({
      ...this.store(),
      profile: this.pessoalForm.value,
      address: this.deliveryMethod === 'delivery' ? this.addressForm.value : null,
      payment: this.paymentForm.value
    }))

    this.router.navigate(['/store'], {
      queryParamsHandling: "merge"
    })
  }

  setPrice(value: number) {
    this.addressForm?.patchValue({
      deliveryValue: value
    })
  }

  cleanAll() {
    this.cartService.cart.set([])
    this.store.set({})
    this.buttonReactive.init()
  }

  send: (() => any) | undefined

  formatarEndereco(endereco: any): string {
    if (!endereco) return "Loja";

    const partes: string[] = [];

    if (endereco.rua) {
      let ruaTexto = endereco.rua;
      if (endereco.numero) {
        ruaTexto += `, Nº ${endereco.numero}`;
      }
      partes.push(ruaTexto);
    }

    if (endereco.localidade) {
      partes.push(endereco.localidade);
    }

    const taxaEntrega = endereco.deliveryValue ?? 0;
    partes.push(`Taxa de entrega: R$ ${taxaEntrega.toFixed(2)}`);

    return partes.join('\n');
  }

  enviarPedidoWhatsApp(pedido: any, numeroDestino: string): void {

    const date = DateTime.fromISO(pedido.dateCreation);

    const dataFormatada = date.toFormat("dd/MM/yyyy HH:mm");

    let pagamento: any = {};
    let perfil: any = {};
    let enderecoObj: any = {};

    try {
      pagamento = pedido.payment;
    } catch { }

    try {
      perfil = pedido.profile;
    } catch { }

    try {
      enderecoObj = pedido.address;
    } catch { }

    const enderecoTexto = this.formatarEndereco(enderecoObj);

    let pedidoTotal = enderecoObj?.deliveryValue || 0

    const produtosTexto = (pedido.amounts || []).map((item: any) => {
      const precoProduto = item.product?.price || 0;
      const precoAtributos = (item.atributes || []).reduce((acc: number, attr: any) => acc + (attr.price || 0), 0);
      const precoTotal = (precoProduto + precoAtributos) * item.quantity;

      pedidoTotal += precoTotal

      const attrViewPrice = (price: number) => {
        if (price > 0) {
          return `(+R$${price.toFixed(2)})`
        } else {
          return ''
        }
      }

      const nomesAtributos = (item.atributes || []).map((attr: any) => `${attr.name} ${attrViewPrice(attr.price)}`);

      let texto = `- ${item.product?.name || "Produto"} (x${item.quantity}) - R$ ${precoTotal.toFixed(2)}`;

      if (item.observation && item.observation.trim() !== "") {
        texto += `\n  ↳ Observação: ${item.observation.trim()}`;
      }

      if (nomesAtributos.length > 0) {
        texto += `\n  ↳ Atributos: ${nomesAtributos.join(", \n    ")}`;
      }

      return texto;
    }).join("\n");

    const troco = `
💰 *Troco:*
R$ ${Number(pagamento.value - pedidoTotal).toFixed(2)}
`.trim()

    const mensagem = `
✅ *Pedido feito com sucesso!*
Para confirmar seu pedido, segue o resumo:

📅 *Data do Pedido:* ${dataFormatada}
🆔 *Número do Pedido:* ${pedido.id}
👤 *Cliente:* ${perfil.name || "Cliente"}
📱 *Telefone:* ${perfil.cellphone || "N/A"}

📍 *Endereço de Entrega:*
${enderecoTexto}

🍕 *Itens do Pedido:*
${produtosTexto}

💳 *Pagamento:* ${this.methodText[pagamento.method?.toLowerCase()] || "N/A"} - R$ ${Number(pagamento.value || 0).toFixed(2)}

${pagamento.value - pedidoTotal > 0 ? troco : ''}
  `.trim();

    const mensagemCodificada = encodeURIComponent(mensagem);
    const url = `https://wa.me/${numeroDestino}?text=${mensagemCodificada}`;
    window.open(url, "_blank");
  }

  validateAll() {
    let forms: FormGroup[] = [this.pessoalForm, this.addressForm, this.paymentForm]

    forms.forEach(f => {
      Object.values(f.controls).forEach(control => {
        control.markAsDirty()
        control.markAsTouched()
      });
    })
  }



}
export function requiredHightValue(value: () => number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {

    if (!control.parent) return null

    const method = control.parent?.get('method')

    if (!method) return null

    console.log(value())

    return method.value === "money" && control.value < value() ? { 'hightValue': { value: control.value } } : null

    // const total = total;
    // let v = inputValue !== null && (parseFloat(inputValue) < total && method() === 'Dinheiro') ? { 'hightValue': { value: inputValue } } : null;
    // return v
  };
}