---
title: Nullable
description: Handle a value that may be absent, with Optional-style chaining and the methods Java 9 added, on Java 8.
section: Core types
order: 4
api: core/Nullable
---

{@api Nullable} wraps a value that may be `null`. It reads like `java.util.Optional`, and also has methods Optional only gained after Java 8, so you can use them on Java 8.

## Creating a Nullable

{@api Nullable#of} accepts `null` and gives an empty Nullable for it, so there is no separate method for values that may be missing.

<!-- sample: nullable/create -->

<!-- api-table: Nullable#of Nullable#empty Nullable#isNull Nullable#isNotNull -->

## Chaining

<!-- sample: nullable/chain -->

<!-- api-table: Nullable#map Nullable#flatMap Nullable#filter -->

## Falling back

{@api Nullable#or} tries another Nullable when this one is empty; the `orElse…` methods give a plain value instead.

<!-- sample: nullable/or -->

<!-- api-table: Nullable#or Nullable#orElse Nullable#orElseGet Nullable#orElseThrow -->

## Acting on the value

<!-- sample: nullable/if-present -->

{@api Nullable#stream} gives a stream of zero or one value, which drops empty values from a larger stream in one step.

<!-- sample: nullable/stream -->

<!-- api-table: Nullable#ifPresent Nullable#ifPresentOrElse Nullable#stream -->
