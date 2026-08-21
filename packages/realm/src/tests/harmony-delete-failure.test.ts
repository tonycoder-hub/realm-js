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

import { expect } from "chai";

import { HARMONY_ENOENT, isMissingPathError, runHarmonyDelete } from "../../binding/harmony/realm/src/main/ets/deleteFailure";

function deleteError(code: unknown, message: string): Error {
  return Object.assign(new Error(message), { code });
}

describe("Harmony deleteFile failure path", () => {
  it("rethrows non-missing delete failures so JS try/catch can observe them", () => {
    const err = deleteError(13900001, "Operation not permitted");
    expect(() =>
      runHarmonyDelete("removeFile", () => {
        throw err;
      }),
    ).to.throw(err);
  });

  it("rethrows removeDirectory failures other than missing path", () => {
    const err = deleteError(13900020, "Invalid argument");
    expect(() =>
      runHarmonyDelete("removeDirectory", () => {
        throw err;
      }),
    ).to.throw(err);
  });

  it("does not throw when the path is already missing (deleteFile sidecars)", () => {
    expect(() =>
      runHarmonyDelete("removeFile", () => {
        throw deleteError(HARMONY_ENOENT, "No such file or directory");
      }),
    ).to.not.throw();
    expect(() =>
      runHarmonyDelete("removeDirectory", () => {
        throw deleteError("ENOENT", "ENOENT");
      }),
    ).to.not.throw();
  });

  it("leaves the success path unchanged", () => {
    let ran = false;
    expect(() =>
      runHarmonyDelete("removeFile", () => {
        ran = true;
      }),
    ).to.not.throw();
    expect(ran).to.equal(true);
  });

  it("classifies Harmony and Node missing-path codes", () => {
    expect(isMissingPathError({ code: HARMONY_ENOENT })).to.equal(true);
    expect(isMissingPathError({ code: "13900002" })).to.equal(true);
    expect(isMissingPathError({ code: "ENOENT" })).to.equal(true);
    expect(isMissingPathError({ code: 13900001 })).to.equal(false);
    expect(isMissingPathError(new Error("fail"))).to.equal(false);
  });
});
