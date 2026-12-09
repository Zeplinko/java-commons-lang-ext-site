---
title: Upgrading to 1.3
description: The methods deprecated since 1.0, when each was deprecated, and what to use instead.
section: Reference
order: 2
---

Nothing has been removed since 1.0.0. Some methods were renamed along the way, and their old names were deprecated; they still work in {{version}}. Moving to the new names now keeps an upgrade to a future major release simple.

## Deprecated methods

Each row shows a deprecated method, the release that deprecated it, and its replacement in the Javadoc's own words.

<!-- api-deprecations -->

To find the calls in your code, compile with `-Xlint:deprecation`.

## Preview APIs

APIs with a Preview badge carry no compatibility promise: the Javadoc says they may change or be removed in any release, without a deprecation cycle first. Check the [changelog](/docs/changelog) when you upgrade if you use them.
