import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DataService } from '../../services/data.service';
import { ZeplinkoMarkComponent } from '../zeplinko-mark/zeplinko-mark.component';
import {
  ZEPLINKO_CONDUCT_URL,
  ZEPLINKO_PRIVACY_URL,
  ZEPLINKO_SECURITY_URL,
  ZEPLINKO_URL,
} from '../../links';

// The footer: whose project this is, and the four links every Zeplinko project
// site carries (License, Security, Code of Conduct, Privacy).
@Component({
  selector: 'app-project-footer',
  imports: [ZeplinkoMarkComponent],
  templateUrl: './project-footer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectFooterComponent {
  /** Docs and API pages use the wider 1280px layout. */
  @Input() wide = false;

  readonly project;
  readonly zeplinkoUrl = ZEPLINKO_URL;
  readonly policyLinks = [
    { name: 'Security', href: ZEPLINKO_SECURITY_URL },
    { name: 'Code of Conduct', href: ZEPLINKO_CONDUCT_URL },
    { name: 'Privacy', href: ZEPLINKO_PRIVACY_URL },
  ];

  constructor(data: DataService) {
    this.project = toSignal(data.project$, { initialValue: null });
  }
}
