// Internationalized email address validation per the TechMenu standard:
// https://github.com/zendesk/techmenu/blob/main/content/standards/email/index.md#email-address-validation
// The validator library does most of the work (same library as zendesk/login-ui-service); the
// rules below cover only what the standard requires and the library does not do.
import { toASCII, toUnicode } from "punycode/";
import isEmail from "validator/lib/isEmail";
import isIP from "validator/lib/isIP";

const MAX_ADDRESS_OCTETS = 320;
const MAX_DOMAIN_OCTETS = 255;

// ignore_max_length also turns off the 63-octet label check, which the standard requires:
// long labels and local parts are a delivery concern, not a validation gate
const VALIDATOR_OPTIONS = {
  allow_utf8_local_part: true,
  ignore_max_length: true,
};

// Printable ASCII, or a Unicode letter, mark or decimal digit (the PRECIS IdentifierClass).
// Rejects control characters, emoji, symbols and Unicode spaces anywhere.
// eslint-disable-next-line no-control-regex
const ALLOWED_CHARACTERS = /^[\x20-\x7e\p{L}\p{M}\p{Nd}]*$/u;

// Invisible characters, including the few classed as letters or marks (such as U+3164)
const INVISIBLE_CHARACTER = /\p{Default_Ignorable_Code_Point}/u;

// A quoted local part may contain anything allowed above except an unescaped double quote.
// A backslash escapes the next character, which must not be a double quote either.
const QUOTED_LOCAL_PART = /^"(?:[^"\\]|\\[^"])+"$/;

// Characters outside the Basic Multilingual Plane, such as 𠮷 (U+20BB7). validator's local part
// regex rejects them, so they are swapped for a BMP letter after the character checks above.
const ASTRAL_CHARACTER = /[\u{10000}-\u{10FFFF}]/gu;

// Measures UTF-8 size
const octets = (value: string): number =>
  new TextEncoder().encode(value).length;

const hasOnlyAllowedCharacters = (value: string): boolean =>
  ALLOWED_CHARACTERS.test(value) && !INVISIBLE_CHARACTER.test(value);

// Decodes A-labels (xn--) so they get the same checks as U-labels, and maps ideographic full
// stops to dots. punycode throws for invalid Punycode; a round-trip mismatch means an A-label
// decoded to empty or plain ASCII. Returns null for either.
const toUnicodeDomain = (domain: string): string | null => {
  try {
    const lowerCaseDomain = domain.toLowerCase();
    const unicodeDomain = toUnicode(lowerCaseDomain);

    return toASCII(unicodeDomain) === toASCII(lowerCaseDomain)
      ? unicodeDomain
      : null;
  } catch {
    return null;
  }
};

const isValidLocalPart = (localPart: string): boolean => {
  if (localPart.startsWith('"')) {
    return QUOTED_LOCAL_PART.test(localPart);
  }

  // Dots are allowed anywhere, but validator rejects leading, trailing and repeated dots
  const withoutExtraDots = localPart
    .split(".")
    .filter(Boolean)
    .join(".")
    .replace(ASTRAL_CHARACTER, "a");

  return (
    withoutExtraDots !== "" &&
    isEmail(`${withoutExtraDots}@example.com`, VALIDATOR_OPTIONS)
  );
};

// IPv4 as a bare address, IPv6 only with the RFC 5321 "IPv6:" tag and no zone ID
const isValidIpLiteral = (literal: string): boolean => {
  if (literal.includes("%")) {
    return false;
  }

  return /^ipv6:/i.test(literal) ? isIP(literal.slice(5), 6) : isIP(literal, 4);
};

const isValidDomain = (domain: string): boolean => {
  if (domain.startsWith("[") && domain.endsWith("]")) {
    return isValidIpLiteral(domain.slice(1, -1));
  }

  return (
    octets(domain) <= MAX_DOMAIN_OCTETS &&
    isEmail(`user@${domain}`, VALIDATOR_OPTIONS)
  );
};

export const isValidInternationalizedEmail = (email: unknown): boolean => {
  if (typeof email !== "string" || email.includes("`")) {
    return false;
  }

  // The last @ separates the parts, since a quoted local part may contain @
  const separator = email.lastIndexOf("@");

  if (separator < 1) {
    return false;
  }

  const localPart = email.slice(0, separator);
  const domain = toUnicodeDomain(email.slice(separator + 1));

  return (
    domain !== null &&
    hasOnlyAllowedCharacters(localPart) &&
    hasOnlyAllowedCharacters(domain) &&
    octets(`${localPart}@${domain}`) <= MAX_ADDRESS_OCTETS &&
    isValidLocalPart(localPart) &&
    isValidDomain(domain)
  );
};
