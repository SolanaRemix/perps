import { AsyncLocalStorage } from "node:async_hooks";

/** Same id `requireUserId` returns while sign-in is off and no production database is configured. */
export const LOCAL_OPERATOR = "dev-user";

const operators = new AsyncLocalStorage<string>();

export function assertOperatorId(value: string): string {
  const id = value.trim();
  if (!id || id.length > 80 || /\s/.test(id) || id.includes(":")) {
    throw new Error("Operator id is missing or unsafe.");
  }
  return id;
}

export function currentOperator(): string {
  const id = operators.getStore();
  if (!id) throw new Error("No operator scope. Refusing an unscoped desk query.");
  return id;
}

export function inOperator(): boolean {
  return operators.getStore() != null;
}

export function withOperator<T>(operatorId: string, fn: () => Promise<T>): Promise<T> {
  return operators.run(assertOperatorId(operatorId), fn);
}

/** Rows without this operator are invisible. Used by the desk queries and the unit test. */
export function visibleToOperator<T extends { operatorId: string }>(rows: T[], caller: string): T[] {
  const id = assertOperatorId(caller);
  return rows.filter((row) => row.operatorId === id);
}
