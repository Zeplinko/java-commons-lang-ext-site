// Badges worked out from the Javadoc jars (see scripts/build-api.js, which
// adds the rest of the API data model).
export interface ApiBadges {
  /** The first release whose Javadoc has the type or member; unset for the first release. */
  since?: string;
  /** Marked @Preview in the Javadoc. */
  preview: boolean;
  /** Marked @Deprecated in the Javadoc. */
  deprecated: boolean;
}
