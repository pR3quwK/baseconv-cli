# baseconv-cli

A small CLI that reads an integer in one base and prints it in another. Bases
run from 2 to 36, so binary, octal, hex and base36 all work.

Wrote this after `Number.parseInt` quietly returned wrong values on radix 36
input. Parsing here is explicit and fails loudly instead.

## Behaviour

- signed input, `+` and `-` both accepted
- `_` separators are skipped, so `1111_0000` reads as binary
- digits outside the source base are rejected, not truncated
- values beyond `Number.MAX_SAFE_INTEGER` stop with exit code 1
- `--group n` adds a space every n output digits
- `--upper` prints `FF` instead of `ff`
- `--from` and `--to` both default to 10

## Usage

```
node --experimental-strip-types src/cli.ts 255 --from 10 --to 16
# ff

node --experimental-strip-types src/cli.ts 1111_1111 --from 2 --to 16
# ff

node --experimental-strip-types src/cli.ts 255 --from 10 --to 2 --group 4
# 1111 1111
```

## Notes and limits

- integers only, no fractions and no floats
- grouping is cosmetic, the value is never rewritten
- one number per run, no batch mode

## Tests

```
node --experimental-strip-types --test tests/
```
