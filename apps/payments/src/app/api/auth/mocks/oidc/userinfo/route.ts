import { getConfiguration } from "@io-ipatente/core";
import { NextResponse } from "next/server";

import { getMockForbiddenResponse } from "@/app/api/auth/mocks/mocks-util";

export async function GET() {
  const {
    OIDC_MOCK_FAMILY_NAME,
    OIDC_MOCK_FISCAL_CODE,
    OIDC_MOCK_FORCED_ENABLE,
    OIDC_MOCK_GIVEN_NAME,
  } = getConfiguration();

  if (!OIDC_MOCK_FORCED_ENABLE) return getMockForbiddenResponse();

  return NextResponse.json(
    {
      family_name: OIDC_MOCK_FAMILY_NAME ?? "Rossi",
      fiscal_code: OIDC_MOCK_FISCAL_CODE ?? "BRNGCM85P19H501Z",
      given_name: OIDC_MOCK_GIVEN_NAME ?? "Mario",
      sub: "1234567890",
    },
    { status: 200 },
  );
}
