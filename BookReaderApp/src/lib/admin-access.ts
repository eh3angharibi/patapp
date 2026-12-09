/**
 * The one mobile allowed into the admin panel. Every other account is a regular user,
 * whatever its stored role: admin access needs this number, verified by SMS, and the admin role.
 */
export const ADMIN_PHONE = "09191695744";

type MaybeAdmin = {
  role?: string | null;
  phoneNumber?: string | null;
  phoneNumberVerified?: boolean | null;
};

export function isAdminUser(user: MaybeAdmin): boolean {
  return (
    user.role === "admin" && user.phoneNumber === ADMIN_PHONE && user.phoneNumberVerified === true
  );
}
