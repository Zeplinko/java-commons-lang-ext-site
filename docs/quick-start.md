---
title: Quick start
description: One short, working example for each core type, Result, Try, Either and Nullable.
section: Getting started
order: 3
---

Every example on this page is compiled and run against {{version}} whenever this site changes, so it works as written. [Install the library](/docs/installation) first.

## Result: a value or a typed error

{@api Result} holds either data or an error whose type you choose. Create one with {@api Result#success} or {@api Result#failure}, and let the caller decide what to do with each.

<!-- sample: quick-start/result -->

{@api Result#onFailure} runs only when there is an error, and {@api Result#orElse} gives the data or a fallback.

## Try: exceptions as values

{@api Try#to} runs code that may throw, checked or unchecked, and keeps the exception instead of throwing it. {@api Try#map} works on the value only when there is one.

<!-- sample: quick-start/try -->

{@api Try#onFailure(Consumer)} sees the exception, if there was one, and the chain carries on.

## Either: one of two values

{@api Either} holds a left value or a right value. Neither side means failure; use it when both are valid answers.

<!-- sample: quick-start/either -->

{@api Either#isRight} tells you which side you have; {@api Either#getRight} and {@api Either#getLeft} read it.

## Nullable: absence without null checks

{@api Nullable} works like `java.util.Optional`, and adds methods that later Java versions gave `Optional`, such as {@api Nullable#or}, {@api Nullable#stream} and {@api Nullable#ifPresentOrElse}, on Java 8.

<!-- sample: quick-start/nullable -->

## Next steps

- Each type has its own guide: [Result](/docs/result), [Try](/docs/try), [Either](/docs/either) and [Nullable](/docs/nullable).
- The [API reference](/api) lists every method, from the Javadoc.
