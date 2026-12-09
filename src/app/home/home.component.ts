import { ChangeDetectionStrategy, Component } from '@angular/core';

// Placeholder until the Home page is built from the mockups.
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-1 flex-col' },
})
export class HomeComponent {}
