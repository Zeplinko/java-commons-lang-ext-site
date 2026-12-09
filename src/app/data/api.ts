// The API data scripts/build-api.js writes into src/assets/api/ from the
// Javadoc jars. Nothing here is typed by hand.

export interface ApiBadges {
  /** The first release whose Javadoc has the type or member; unset for the first release. */
  since?: string;
  /** Marked @Preview in the Javadoc. */
  preview: boolean;
  /** Marked @Deprecated in the Javadoc. */
  deprecated: boolean;
}

export interface ApiVersions {
  latest: string;
  /** The library's base package, dropped from package names in URLs. */
  base: string;
  /** Newest first. */
  versions: string[];
}

export type ApiKind = 'class' | 'interface' | 'enum' | 'annotation';

export interface ApiTypeSummary {
  name: string; // 'Retryable.Outcome'
  fullName: string; // 'Retryable.Outcome<T>'
  kind: ApiKind;
  firstSentence: string; // HTML
  badges: ApiBadges;
}

export interface ApiPackage {
  name: string; // short: 'util.resilience'
  fullName: string; // 'org.zeplinko.commons.lang.ext.util.resilience'
  types: ApiTypeSummary[];
}

export interface ApiChangeRef {
  type: string;
  package: string;
  member?: string;
  anchor?: string;
  signature?: string;
}

export interface ApiChanges {
  /** The release these changes are compared with. */
  since: string;
  newTypes: ApiChangeRef[];
  newMembers: ApiChangeRef[];
  deprecated: ApiChangeRef[];
}

export interface ApiIndex {
  version: string;
  packages: ApiPackage[];
  /** Null for the first release. */
  changes: ApiChanges | null;
}

export type ApiSectionId =
  | 'enum-constants'
  | 'fields'
  | 'constructors'
  | 'static-methods'
  | 'methods'
  | 'elements';

export interface ApiMember {
  anchor: string; // the Javadoc's own anchor, e.g. 'recover-java.lang.Class-java.util.function.Function-'
  name: string;
  signatureHtml: string;
  signature: string;
  static: boolean;
  annotations: string[];
  deprecatedHtml?: string;
  copiedFromHtml?: string;
  firstSentence: string;
  descriptionHtml: string;
  tags: Record<string, string[]>;
  badges: ApiBadges;
}

export interface ApiSection {
  id: ApiSectionId;
  members: ApiMember[];
}

export interface ApiInherited {
  fromHtml: string;
  members: { name: string; href: string | null }[];
}

export interface ApiType extends ApiTypeSummary {
  package: string;
  shortPackage: string;
  signatureHtml: string;
  signature: string;
  annotations: string[];
  inheritance: string[];
  relations: Record<string, string[]>;
  deprecatedHtml?: string;
  descriptionHtml: string;
  tags: Record<string, string[]>;
  sections: ApiSection[];
  inherited: ApiInherited[];
}
