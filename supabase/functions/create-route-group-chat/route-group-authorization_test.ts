import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { canManageSchoolRouteCity } from "../_shared/route-authorization.ts";

Deno.test("customer support can create route groups only when city-authorized", () => {
  const employee = { is_active: true, departments: ["customer_support"], cities: ["giza"] };
  assertEquals(canManageSchoolRouteCity(employee, "الجيزة", ["operations", "customer_support"]), true);
  assertEquals(canManageSchoolRouteCity(employee, "Cairo", ["operations", "customer_support"]), false);
  assertEquals(canManageSchoolRouteCity(employee, "Giza"), false);
});