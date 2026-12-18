import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Injectable, OnDestroy, ViewChild } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { BehaviorSubject, Subscription } from 'rxjs';

export interface Confirmation {
  title: string;
  question: string;
  entity: string;
  detail?: string;
  confirmLabel: string;
  destructive?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ConfirmationDialogService {
  private readonly active = new BehaviorSubject<Confirmation | null>(null);
  readonly active$ = this.active.asObservable();
  private resolve?: (confirmed: boolean) => void;

  confirm(options: Confirmation): Promise<boolean> {
    if (this.resolve) { return Promise.resolve(false); }
    return new Promise<boolean>(resolve => {
      this.resolve = resolve;
      this.active.next(options);
    });
  }

  finish(confirmed: boolean): void {
    const resolve = this.resolve;
    if (!resolve) { return; }
    this.resolve = undefined;
    this.active.next(null);
    resolve(confirmed);
  }
}

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <dialog #dialog aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-question confirm-entity"
      (cancel)="cancel($event)" (keydown)="handleKeys($event)">
      <ng-container *ngIf="request as item">
        <span class="dialog-symbol" [class.is-destructive]="item.destructive" aria-hidden="true">
          {{ item.destructive ? '!' : '✓' }}
        </span>
        <h2 #heading id="confirm-title" tabindex="-1">{{ item.title }}</h2>
        <p id="confirm-question" class="dialog-question">{{ item.question }}</p>
        <div id="confirm-entity" class="dialog-entity">
          <strong>{{ item.entity }}</strong>
          <span *ngIf="item.detail">{{ item.detail }}</span>
        </div>
        <div class="dialog-actions">
          <button #cancelButton type="button" class="btn-outline" (click)="complete(false)">Cancel</button>
          <button #confirmButton type="button" class="btn-primary" [class.dialog-danger]="item.destructive"
            (click)="complete(true)">{{ item.confirmLabel }}</button>
        </div>
      </ng-container>
    </dialog>
  `,
  styles: [`
    dialog {
      width: min(480px, calc(100vw - 32px));
      max-height: calc(100vh - 32px);
      overflow-y: auto;
      padding: clamp(20px, 4vw, 28px);
      border: 1px solid var(--line);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-lg);
      background: var(--white);
      color: var(--ink);
    }
    dialog::backdrop { background: rgb(7 32 23 / 0.62); }
    .dialog-symbol {
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      border-radius: var(--radius);
      background: var(--brand-soft);
      color: var(--brand-700);
      font-weight: 700;
      font-size: var(--fs-xl);
      margin-bottom: var(--space-3);
    }
    .is-destructive { background: var(--danger-bg); color: var(--danger); }
    h2 { font-size: var(--fs-xl); margin: 0; }
    h2:focus { outline: none; }
    .dialog-question { color: var(--muted); margin: var(--space-2) 0 var(--space-4); }
    .dialog-entity {
      display: grid;
      gap: 4px;
      padding: var(--space-3);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      overflow-wrap: anywhere;
    }
    .dialog-entity span { color: var(--muted); font-size: var(--fs-sm); }
    .dialog-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-2); margin-top: var(--space-5); }
    .dialog-actions .btn-outline:hover { background: var(--surface); border-color: var(--line); color: var(--ink); }
    .dialog-danger { background: var(--danger); box-shadow: none; }
    .dialog-danger:hover { background: #961c14; }
    @media (max-width: 420px) { .dialog-actions > button { flex: 1 1 auto; } }
  `]
})
export class ConfirmationDialogComponent implements AfterViewInit, OnDestroy {
  @ViewChild('dialog', { static: true }) private dialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('heading') private heading?: ElementRef<HTMLHeadingElement>;
  @ViewChild('cancelButton') private cancelButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('confirmButton') private confirmButton?: ElementRef<HTMLButtonElement>;
  request: Confirmation | null = null;
  private opener: HTMLElement | null = null;
  private readonly subscriptions = new Subscription();

  constructor(
    private dialogs: ConfirmationDialogService,
    private changeDetector: ChangeDetectorRef,
    private router: Router
  ) { }

  ngAfterViewInit(): void {
    const element = this.dialog.nativeElement;
    this.subscriptions.add(this.dialogs.active$.subscribe(request => {
      this.request = request;
      if (request) {
        const focused = element.ownerDocument.activeElement;
        this.opener = focused instanceof HTMLElement ? focused : null;
        this.changeDetector.detectChanges();
        if (!element.open) { element.showModal(); }
        // Do not focus a destructive button just because the dialog opened.
        this.heading?.nativeElement.focus({ preventScroll: true });
      } else if (element.open) {
        element.close();
        if (this.opener?.isConnected) { this.opener.focus({ preventScroll: true }); }
        this.opener = null;
      }
    }));
    this.subscriptions.add(this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) { this.dialogs.finish(false); }
    }));
  }

  complete(confirmed: boolean): void { this.dialogs.finish(confirmed); }

  cancel(event: Event): void {
    event.preventDefault();
    this.complete(false);
  }

  handleKeys(event: KeyboardEvent): void {
    const cancel = this.cancelButton?.nativeElement;
    const primary = this.confirmButton?.nativeElement;
    const active = this.dialog.nativeElement.ownerDocument.activeElement;
    if (!cancel || !primary) { return; }
    if (event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) { this.complete(active !== cancel); }
    } else if (event.key === 'Tab') {
      if (event.shiftKey && active !== primary) {
        event.preventDefault();
        primary.focus();
      } else if (!event.shiftKey && active !== cancel) {
        event.preventDefault();
        cancel.focus();
      }
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.dialogs.finish(false);
  }
}
