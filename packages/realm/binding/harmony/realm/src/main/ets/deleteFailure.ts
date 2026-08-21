////////////////////////////////////////////////////////////////////////////
//
// Copyright 2026 Realm Inc.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//
////////////////////////////////////////////////////////////////////////////

/**
 * OpenHarmony fileIo "No such file or directory".
 * Missing sidecar files (.lock / .note / .management) must stay silent so
 * Realm.deleteFile remains idempotent, matching Node/Android/iOS.
 */
export const HARMONY_ENOENT = 13900002;

export function isMissingPathError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const code = (error as { code?: unknown }).code;
  return code === HARMONY_ENOENT || code === "13900002" || code === "ENOENT";
}

/**
 * Run a Harmony delete. Re-throw failures so JS try/catch can observe them
 * (RNRealmModule previously only logged). Missing paths are not failures.
 */
export function runHarmonyDelete(operation: string, fn: () => void): void {
  try {
    fn();
  } catch (error) {
    if (isMissingPathError(error)) {
      return;
    }
    console.error(`realm RNRealmModule ${operation} err:`, error);
    throw error;
  }
}
