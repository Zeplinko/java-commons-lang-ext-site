import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ZeplinkoMarkComponent } from '../zeplinko-mark/zeplinko-mark.component';
import {
  ZEPLINKO_CONDUCT_URL,
  ZEPLINKO_GOVERNANCE_URL,
  ZEPLINKO_PROJECTS_URL,
  ZEPLINKO_SECURITY_URL,
  ZEPLINKO_URL,
} from '../../links';

// The dark "A Zeplinko project" strip above every page.
@Component({
  selector: 'app-zeplinko-bar',
  imports: [ZeplinkoMarkComponent],
  templateUrl: './zeplinko-bar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ZeplinkoBarComponent {
  /** Docs and API pages use the wider 1280px layout. */
  @Input() wide = false;

  readonly homeUrl = ZEPLINKO_URL;
  readonly links = [
    { name: 'All projects', href: ZEPLINKO_PROJECTS_URL, phone: true },
    { name: 'Security', href: ZEPLINKO_SECURITY_URL, phone: false },
    { name: 'Code of Conduct', href: ZEPLINKO_CONDUCT_URL, phone: false },
    { name: 'Governance', href: ZEPLINKO_GOVERNANCE_URL, phone: false },
  ];
}
