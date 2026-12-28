// The trailing-slash specifier resolves the userland `punycode` package instead of
// the deprecated Node core module; the package ships no types.
declare module "punycode/" {
  export function toASCII(input: string): string;
  export function toUnicode(input: string): string;
}
