---
title: Either
description: Hold one of two values of different types, when neither of them is an error.
section: Core types
order: 3
api: core/Either
---

{@api Either} holds a left value or a right value, never both. Neither side means failure: use it when a value can legitimately be one of two kinds. When one side is an error, {@api Result} says so more clearly.

## Creating an Either

<!-- sample: either/create -->

<!-- api-table: Either#left Either#right -->

## Reading it

Check which side you have, then read that side. The getter for the other side returns `null`.

<!-- sample: either/read -->

<!-- api-table: Either#isLeft Either#isRight Either#getLeft Either#getRight -->

## Transforming

{@api Either#map} and {@api Either#flatMap} take one function per side and apply the one that matches. {@api Either#swap} turns left into right and right into left.

<!-- sample: either/map -->

<!-- api-table: Either#map Either#flatMap Either#swap -->
