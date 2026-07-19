const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "cse.230840131105@gmail.com,pately7034@gmail.com")
  .split(",")
  .map((email) => email.trim().toLowerCase());

export function isUserAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}
