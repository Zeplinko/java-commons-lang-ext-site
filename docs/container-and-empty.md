---
title: Container and Empty
description: Hold one value, change it from inside a lambda, or stand for "nothing" where a value is required.
section: Core types
order: 5
api: core/Container
---

These small types fill gaps in plain Java: a holder for one value, a holder you can update from inside a lambda, and a value that means "nothing".

## Container

{@api Container} holds one value that never changes.

<!-- sample: container/of -->

<!-- api-table: Container#of Container#getValue -->

:::note
Create a Container with {@api Container#of}. Its constructor is deprecated.
:::

## MutableContainer

{@api MutableContainer} is a Container whose value can be replaced. Lambdas can only use local variables that never change; a MutableContainer gets around that, for example to total values in a `forEach`.

<!-- sample: container/mutable -->

<!-- api-table: MutableContainer#of MutableContainer#setValue -->

## Empty

{@api Empty} has a single instance, {@api Empty#getInstance}, and stands for "nothing" where a type needs a value. {@api Try#run} uses it: a Try of code with no result holds Empty when it succeeds.

<!-- sample: container/empty -->
