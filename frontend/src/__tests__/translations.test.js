import { describe, it, expect } from "vitest";
import { translations, languages } from "../i18n/translations";

describe("i18n Translations Suite", () => {
  it("should have all 3 languages configured", () => {
    expect(languages).toHaveLength(3);
    const codes = languages.map((l) => l.code);
    expect(codes).toEqual(["en", "kn", "hi"]);
  });

  it("should have speech locales defined for all languages", () => {
    languages.forEach((lang) => {
      expect(lang.speechLocale).toBeDefined();
      expect(lang.speechLocale.length).toBeGreaterThan(2);
    });
  });

  it("should contain consistent keys across en, kn, and hi", () => {
    const enKeys = Object.keys(translations.en).sort();
    const knKeys = Object.keys(translations.kn).sort();
    const hiKeys = Object.keys(translations.hi).sort();

    expect(knKeys).toEqual(enKeys);
    expect(hiKeys).toEqual(enKeys);
  });

  it("should have valid Kannada and Hindi Unicode text", () => {
    // Kannada appTitle
    expect(translations.kn.appTitle).toBe("ಇಕೋಲೈಫ್ AI");
    expect(translations.kn.send).toBe("ಕಳುಹಿಸಿ");
    expect(translations.kn.newChat).toBe("ಹೊಸ ಸಂಭಾಷಣೆ");

    // Hindi appTitle
    expect(translations.hi.appTitle).toBe("इकोलाइफ AI");
    expect(translations.hi.send).toBe("भेजें");
    expect(translations.hi.newChat).toBe("नई बातचीत");
  });

  it("should have 4 sustainability prompts for each language", () => {
    expect(translations.en.prompts).toHaveLength(4);
    expect(translations.kn.prompts).toHaveLength(4);
    expect(translations.hi.prompts).toHaveLength(4);

    translations.kn.prompts.forEach((p) => {
      expect(p.title).toBeDefined();
      expect(p.desc).toBeDefined();
      expect(p.title.length).toBeGreaterThan(0);
    });
  });
});
