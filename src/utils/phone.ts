import {
  CountryCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
} from "libphonenumber-js/mobile";

/** Use in onChangeText: keeps digits only and blocks input past the country's length. */
export function sanitizePhone(
  text: string,
  previous: string,
  country: CountryCode,
): string {
  const digits = text.replace(/\D/g, "");
  const tooLong = validatePhoneNumberLength(digits, country) === "TOO_LONG";
  // Deleting is always allowed, e.g. after switching to a country with shorter numbers.
  return tooLong && digits.length > previous.length ? previous : digits;
}

/** Returns an error message, or null if the mobile number is valid. */
export function getPhoneError(
  phone: string,
  country: CountryCode,
): string | null {
  if (!phone) return "Phone number is required.";
  return isValidPhoneNumber(phone, country)
    ? null
    : "Enter a valid mobile number.";
}

/** Local number without the country code or leading trunk 0, e.g. 9106888421. */
export function toNationalNumber(phone: string, country: CountryCode): string {
  return parsePhoneNumberFromString(phone, country)?.nationalNumber ?? phone;
}
