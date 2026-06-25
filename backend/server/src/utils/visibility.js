export function visibilityFilter(user) {
  if (!user) return { visibility: "PUBLIC" };
  const role = user.role;
  if (role === "SUPER_ADMIN" || role === "ADMIN") return {};
  if (role === "EMPLOYEE_USER")
    return { visibility: { in: ["PUBLIC", "MEMBERS_ONLY", "EMPLOYEES_ONLY"] } };
  return { visibility: { in: ["PUBLIC", "MEMBERS_ONLY"] } };
}