const disposableEmailDomains = new Set([
  "10minutemail.com",
  "10minutemail.net",
  "disposablemail.com",
  "dispostable.com",
  "dropmail.me",
  "emailfake.com",
  "emailondeck.com",
  "fakeinbox.com",
  "getnada.com",
  "guerrillamail.com",
  "inboxkitten.com",
  "mail.tm",
  "maildrop.cc",
  "mailinator.com",
  "mintemail.com",
  "minuteinbox.com",
  "mohmal.com",
  "nada.email",
  "sharklasers.com",
  "temp-mail.org",
  "tempmail.com",
  "tempmailo.com",
  "throwawaymail.com",
  "trashmail.com",
  "yopmail.com",
]);

export function getSignupEmailError(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const separator = normalizedEmail.lastIndexOf("@");
  if (separator <= 0 || separator === normalizedEmail.length - 1) return null;

  const localPart = normalizedEmail.slice(0, separator);
  const domain = normalizedEmail.slice(separator + 1).replace(/\.+$/, "");

  if ((domain === "gmail.com" || domain === "googlemail.com") && localPart.includes("+")) {
    return "Gmail plus-address aliases can't be used to create an account. Use your primary Gmail address.";
  }

  const isDisposable = [...disposableEmailDomains].some((blockedDomain) =>
    domain === blockedDomain || domain.endsWith(`.${blockedDomain}`)
  );
  if (isDisposable) return "Disposable email addresses can't be used to create an account.";

  return null;
}
