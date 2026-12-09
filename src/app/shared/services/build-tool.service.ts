import { Injectable, signal } from '@angular/core';
import { BuildTool } from '../../data/interfaces';

/**
 * The build tool the reader picked in an install snippet, shared by every
 * snippet on the site during the visit. It is deliberately not stored in
 * cookies or local storage: the Privacy page promises neither.
 */
@Injectable({ providedIn: 'root' })
export class BuildToolService {
  readonly tool = signal<BuildTool>('maven');
}
