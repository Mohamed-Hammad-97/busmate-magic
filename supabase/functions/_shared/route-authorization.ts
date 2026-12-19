export interface EmployeeRouteAccess {
  departments?: string[] | null;
  cities?: string[] | null;
  city?: string | null;
  is_active?: boolean | null;
}

const canonicalCity = (value: string): string => {
  const city = value.trim().toLowerCase();
  if (city.includes("cairo") || city.includes("القاهرة") || city.includes("قاهرة")) return "cairo";
  if (city.includes("giza") || city.includes("الجيزة") || city.includes("جيزة")) return "giza";
  if (city.includes("alexandria") || city.includes("الإسكندرية") || city.includes("اسكندرية")) return "alexandria";
  return city;
};

export function canManageSchoolRouteCity(
  employee: EmployeeRouteAccess | null | undefined,
  routeCity: string | null | undefined,
  allowedDepartments: string[] = ["operations"],
): boolean {
  if (!employee?.is_active || !employee.departments?.some((department) => allowedDepartments.includes(department)) || !routeCity?.trim()) {
    return false;
  }

  const assignedCities = (employee.cities ?? []).filter((city): city is string => Boolean(city?.trim()));
  const legacyCity = employee.city?.trim();
  const allowedCities = assignedCities.length > 0 ? assignedCities : legacyCity ? [legacyCity] : [];

  // An empty city selection means all cities in the employee settings.
  return allowedCities.length === 0 || allowedCities.some((city) => canonicalCity(city) === canonicalCity(routeCity));
}

export async function isEmployeeAllowedForSchoolRoute(
  admin: any,
  userId: string,
  route: any,
  allowedDepartments: string[] = ["operations"],
): Promise<boolean> {
  if (!route) return false;

  const [{ data: role }, { data: employee }] = await Promise.all([
    admin.from("user_roles").select("role").eq("user_id", userId).maybeSingle(),
    admin.from("employees").select("departments, cities, city, is_active").eq("user_id", userId).maybeSingle(),
  ]);

  if (role?.role === "super_admin") return true;

  const school = Array.isArray(route.schools) ? route.schools[0] : route.schools;
  return canManageSchoolRouteCity(employee, school?.city, allowedDepartments);
}