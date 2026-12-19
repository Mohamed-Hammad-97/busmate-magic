import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { canManageSchoolRouteCity } from "../_shared/route-authorization.ts";

Deno.test("school operations can start trips only in assigned cities", () => {
  const employee = { is_active: true, departments: ["operations"], cities: ["cairo"] };
  assertEquals(canManageSchoolRouteCity(employee, "القاهرة"), true);
  assertEquals(canManageSchoolRouteCity(employee, "Alexandria"), false);
});

Deno.test("inactive and unrelated employees cannot start school trips", () => {
  assertEquals(canManageSchoolRouteCity({ is_active: false, departments: ["operations"] }, "Cairo"), false);
  assertEquals(canManageSchoolRouteCity({ is_active: true, departments: ["finance"] }, "Cairo"), false);
});