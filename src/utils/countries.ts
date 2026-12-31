import isoCountries from "i18n-iso-countries";
import english from "i18n-iso-countries/langs/en.json";
import {
    CountryCode,
    getCountries,
    getCountryCallingCode,
    getExampleNumber,
} from "libphonenumber-js/mobile";
import examples from "libphonenumber-js/mobile/examples";

isoCountries.registerLocale(english);

export type Country = {
  iso: CountryCode;
  name: string;
  flag: string;
  code: string;
  placeholder: string;
};

// A flag emoji is the two "regional indicator" letters of the country code.
const toFlag = (iso: string) =>
  String.fromCodePoint(...[...iso].map((c) => 127397 + c.charCodeAt(0)));

// Clearer names than the library's short aliases.
const NAMES: Partial<Record<CountryCode, string>> = {
  GB: "United Kingdom",
  KR: "South Korea",
};

export const countries: Country[] = getCountries()
  .map((iso) => ({
    iso,
    name:
      NAMES[iso] ?? isoCountries.getName(iso, "en", { select: "alias" }) ?? "",
    flag: toFlag(iso),
    code: `+${getCountryCallingCode(iso)}`,
    placeholder:
      getExampleNumber(iso, examples)?.nationalNumber ?? "Phone number",
  }))
  // Skip tiny territories that have no name in the list.
  .filter((country) => country.name)
  .sort((a, b) => a.name.localeCompare(b.name));

export const defaultCountry =
  countries.find((country) => country.iso === "PH") ?? countries[0];
