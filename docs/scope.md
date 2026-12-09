---
title: Scope
description: Configure an object, transform a value or run a block of code as one expression.
section: Utilities
order: 2
api: util.function/Scope
---

{@api Scope} has three small static methods that turn a few statements into one expression. They help where Java wants an expression, such as a field initialiser, a `return` or a lambda.

## Configuring an object

{@api Scope#mutate} hands an object to a block of code and returns the same object.

<!-- sample: scope/mutate -->

## Transforming a value

{@api Scope#transform} applies a function to a value and returns the result.

<!-- sample: scope/transform -->

## Running a block as an expression

{@api Scope#execute} runs a block and returns its result, which keeps branching logic in one place.

<!-- sample: scope/execute -->

<!-- api-table: Scope#mutate Scope#transform Scope#execute -->
