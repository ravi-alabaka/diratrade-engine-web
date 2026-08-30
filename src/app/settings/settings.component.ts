import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { BackendServiceService } from '../backend-service.service';
import { KiteSettings } from '../model/app-settings';
@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html'
})
export class SettingsComponent implements OnInit {

  form!: FormGroup;
  originalValue: any;

  hide = {
    smartapi: true,
    kite: true
  };

  constructor(private fb: FormBuilder, private backendService: BackendServiceService) { }

  ngOnInit() {
    this.form = this.fb.group({
      execution: this.fb.group({
        mode: [{ value: 'LIVE', disabled: true }]
      }),

      smartapi: this.fb.group({
        clientCode: [''],
        pin: [''],
        apiKey: [''],
        totp: ['']
      }),

      kiteconnect: this.fb.group({
        clientCode: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
        apiKey: ['', [Validators.required, Validators.minLength(10)]],
        secretKey: ['', [Validators.required, Validators.minLength(10)]]
      }),

      chartink: this.fb.group({
        cookie: [''],
        xsrfToken: ['']
      }),

      scanner: this.fb.group({
        enabled: [true]
      })
    });

    // this.loadSettings();
  }

  loadSettings() {
    // ?? Replace with API call
    const mock = {
      execution: { mode: 'LIVE' },
      smartapi: { clientCode: 'XXX', pin: '1234', apiKey: 'key', totp: '0000' },
      kiteconnect: {
        tokenUrl: 'https://kite.trade/connect/login',
        clientCode: 'ABC',
        apiKey: 'key',
        secretKey: 'secret',
        sessionToken: 'token'
      },
      chartink: {
        cookie: '_cc_id=...',
        xsrfToken: 'token...'
      },
      scanner: { enabled: true }
    };

    this.form.patchValue(mock);
    this.originalValue = this.form.getRawValue();
  }

  getLoginURL() {
    console.log(this.form.value);
    let kiteCreds: KiteSettings = this.form.value.kiteconnect;
    this.backendService.getKiteLoginURL(kiteCreds).subscribe(url => window.location.href = url);
  }

  cancel() {
    this.form.reset(this.originalValue);
  }
}