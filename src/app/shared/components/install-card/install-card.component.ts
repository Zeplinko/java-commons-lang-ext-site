import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BuildTool, MavenCoordinates } from '../../../data/interfaces';
import { installSnippet, installSnippetHtml } from '../../utils/releases';
import { BuildToolService } from '../../services/build-tool.service';
import { Tab, TabsComponent } from '../tabs/tabs.component';
import { CopyButtonComponent } from '../copy-button/copy-button.component';

/**
 * The dependency snippet for Maven, Gradle Kotlin DSL and Gradle Groovy DSL,
 * built from the coordinates and version in the data, with a Copy button. The
 * chosen build tool is shared with every other install card on the site.
 */
@Component({
  selector: 'app-install-card',
  imports: [TabsComponent, CopyButtonComponent],
  templateUrl: './install-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class InstallCardComponent {
  @Input({ required: true }) coords!: MavenCoordinates;
  @Input({ required: true }) version!: string;

  readonly tabs: Tab[] = [
    { id: 'maven', label: 'Maven' },
    { id: 'gradle-kotlin', label: 'Gradle (Kotlin)', shortLabel: 'Gradle KTS' },
    { id: 'gradle-groovy', label: 'Gradle (Groovy)', shortLabel: 'Gradle' },
  ];

  constructor(readonly buildTool: BuildToolService) {}

  get code(): string {
    return installSnippet(this.buildTool.tool(), this.coords, this.version);
  }

  get html(): string {
    return installSnippetHtml(this.buildTool.tool(), this.coords, this.version);
  }

  select(tool: string): void {
    this.buildTool.tool.set(tool as BuildTool);
  }
}
