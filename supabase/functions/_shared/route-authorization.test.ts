// @ts-ignore bun test runner types
import { describe, expect, it } from "bun:test";
import { canManageSchoolRouteCity } from "./route-authorization";

const operationsEmployee = (overrides: Record<string, unknown> = {}) => ({
  is_active: true,
  departments: ["operations"],
  cities: ["cairo"],
  city: "cairo",
  ...overrides,
});

describe("school route authorization", () => {
  it("matches Arabic and English names for an assigned city", () => {
    expect(canManageSchoolRouteCity(operationsEmployee(), "القاهرة")).toBe(true);
  });

  it("denies an operations employee outside their assigned city", () => {
    expect(canManageSchoolRouteCity(operationsEmployee(), "Alexandria")).toBe(false);
  });

  it("allows all cities when the employee has no city restriction", () => {
    expect(canManageSchoolRouteCity(operationsEmployee({ cities: [], city: null }), "Giza")).toBe(true);
  });

  it("denies non-operations and inactive employees", () => {
    expect(canManageSchoolRouteCity(operationsEmployee({ departments: ["customer_support"] }), "Cairo")).toBe(false);
    expect(canManageSchoolRouteCity(operationsEmployee({ is_active: false }), "Cairo")).toBe(false);
  });

  it("allows support staff only when explicitly granted and city-authorized", () => {
    const supportEmployee = operationsEmployee({ departments: ["customer_support"] });
    expect(canManageSchoolRouteCity(supportEmployee, "Cairo", ["operations", "customer_support"])).toBe(true);
    expect(canManageSchoolRouteCity(supportEmployee, "Cairo")).toBe(false);
    expect(canManageSchoolRouteCity(supportEmployee, "Giza", ["operations", "customer_support"])).toBe(false);
  });

  it("denies a route without a city", () => {
    expect(canManageSchoolRouteCity(operationsEmployee(), null)).toBe(false);
  });
});