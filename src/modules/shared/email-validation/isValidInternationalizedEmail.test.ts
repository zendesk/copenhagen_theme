import { isValidInternationalizedEmail } from "./isValidInternationalizedEmail";

describe("isValidInternationalizedEmail", () => {
  describe("accepts", () => {
    it.each([
      ["plain ASCII", "user@example.com"],
      ["subdomain", "user@mail.example.co.uk"],
      ["Latin local part with diacritics", "björn@example.com"],
      ["Cyrillic local part", "пользователь@example.com"],
      ["CJK local part", "用户@example.com"],
      ["local part outside the BMP", "𠮷田@example.com"],
      ["Arabic local part", "مستخدم@example.com"],
      ["IDN domain (U-label)", "user@bücher.example"],
      ["IDN domain with IDN TLD", "user@пример.рф"],
      ["IDN domain (A-label)", "user@xn--bcher-kva.example"],
      ["fully internationalized address", "用户@例子.广告"],
      ["plus addressing", "user+tag@example.com"],
      ["plus addressing with unicode", "björn+news@example.com"],
      ["quoted local part", '"john doe"@example.com'],
      ["quoted local part with @", '"john@doe"@example.com'],
      ["quoted local part with escaped char", '"john\\ doe"@example.com'],
      ["leading dot in local part", ".user@example.com"],
      ["trailing dot in local part", "user.@example.com"],
      ["consecutive dots in local part", "us..er@example.com"],
      ["ideographic full stop in domain", "user@example。com"],
      ["IPv4 literal domain", "user@[192.168.0.1]"],
      ["IPv6 literal domain", "user@[IPv6:2001:db8::1]"],
      ["uppercase", "USER@EXAMPLE.COM"],
      ["63-octet label", `user@${"a".repeat(63)}.com`],
      // The standard accepts long labels: delivery is a concern, not a validation gate
      ["label over 63 octets", `user@${"a".repeat(64)}.com`],
    ])("%s: %s", (_label, email) => {
      expect(isValidInternationalizedEmail(email)).toBe(true);
    });
  });

  describe("rejects", () => {
    it.each([
      ["backtick in local part", "us`er@example.com"],
      ["backtick in domain", "user@exam`ple.com"],
      ["backtick only", "`@example.com"],
      ["emoji in local part", "😀@example.com"],
      ["emoji in domain", "user@exa😀mple.com"],
      ["dotless domain", "user@localhost"],
      ["dotless domain with unicode", "björn@example"],
      ["mailbox form", "John Doe <john@example.com>"],
      ["mailbox form with quotes", '"John Doe" <john@example.com>'],
      ["unquoted quote in local part", 'jo"hn@example.com'],
      ["unescaped quote inside quoted local part", '"jo"hn"@example.com'],
      ["escaped quote inside quoted local part", '"jo\\"hn"@example.com'],
      ["missing @", "userexample.com"],
      ["missing local part", "@example.com"],
      ["missing domain", "user@"],
      ["empty string", ""],
      ["whitespace in local part", "us er@example.com"],
      ["Unicode space in local part", "us\u00a0er@example.com"],
      ["control character", "us\ter@example.com"],
      ["invisible character (U+3164)", "us\u3164er@example.com"],
      ["zero width space", "us\u200ber@example.com"],
      ["domain with underscore", "user@exa_mple.com"],
      ["domain starting with hyphen", "user@-example.com"],
      ["invalid Punycode A-label", "user@xn--a.example"],
      ["A-label decoding to plain ASCII", "user@xn--example-.com"],
      ["IPv6 literal without tag", "user@[2001:db8::1]"],
      ["IPv6 literal with zone ID", "user@[IPv6:fe80::1%eth0]"],
      ["invalid IPv4 literal", "user@[999.1.1.1]"],
      [
        "address over 320 octets",
        `${"a".repeat(64)}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(
          63
        )}.${"e".repeat(63)}.com`,
      ],
      [
        "multi-byte address over 320 octets",
        `${"ü".repeat(100)}@${"ü".repeat(60)}.${"ü".repeat(60)}.${"ü".repeat(
          60
        )}.com`,
      ],
    ])("%s: %s", (_label, email) => {
      expect(isValidInternationalizedEmail(email)).toBe(false);
    });

    it.each([[undefined], [null], [42], [{}]])(
      "non-string input: %p",
      (value) => {
        expect(isValidInternationalizedEmail(value)).toBe(false);
      }
    );
  });
});
