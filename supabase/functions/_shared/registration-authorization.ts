export function ownsParentAccount(
  parentAccountId: string,
  authorizedParentIds: ReadonlySet<string>,
): boolean {
  return authorizedParentIds.has(parentAccountId);
}