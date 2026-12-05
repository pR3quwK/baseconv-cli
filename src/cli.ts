import { pathToFileURL } from "node:url";
import { BaseError, convert } from "./base.ts";

export interface Options {
  input: string;
  from: number;
  to: number;
  group: number;
  upper: boolean;
  help: boolean;
}

export const USAGE = "usage: baseconv <number> --from <base> --to <base> [--group <n>] [--upper]";

function readNumber(flag: string, value: string | undefined): number {
  if (value === undefined) {
    throw new BaseError(`${flag} needs a value`);
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) {
    throw new BaseError(`${flag} expects an integer`);
  }
  return parsed;
}

export function parseArgs(argv: string[]): Options {
  const positional: string[] = [];
  const options: Options = { input: "", from: 10, to: 10, group: 0, upper: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--from" || arg === "--to" || arg === "--group") {
      const value = readNumber(arg, argv[i + 1]);
      if (arg === "--from") {
        options.from = value;
      } else if (arg === "--to") {
        options.to = value;
      } else {
        options.group = value;
      }
      i += 1;
    } else if (arg === "--upper") {
      options.upper = true;
    } else if (arg.startsWith("-") && arg !== "-") {
      throw new BaseError(`unknown flag ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (options.help) {
    return options;
  }
  if (positional.length !== 1) {
    throw new BaseError("expected exactly one number argument");
  }
  options.input = positional[0];
  return options;
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function run(argv: string[], out: (line: string) => void, err: (line: string) => void): number {
  let options: Options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    err(describe(error));
    err(USAGE);
    return 2;
  }
  if (options.help) {
    out(USAGE);
    return 0;
  }
  try {
    out(convert(options.input, options.from, options.to, options.group, options.upper));
    return 0;
  } catch (error) {
    err(describe(error));
    return 1;
  }
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = run(
    process.argv.slice(2),
    (line) => console.log(line),
    (line) => console.error(line),
  );
}
