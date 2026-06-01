import { NextResponse } from "next/server";

const mockSession = {
  user: {
    id: "60c72b2f9b1d8a001f8e1001",
    name: "John Doe",
    email: "john@example.com",
    role: "ADMIN",
    registrationNumber: "GP-1001"
  },
  expires: "2099-01-01T00:00:00.000Z"
};

export async function GET(req) {
  const { pathname } = new URL(req.url);

  if (pathname.endsWith("/session")) {
    return NextResponse.json(mockSession);
  }

  if (pathname.endsWith("/providers")) {
    return NextResponse.json({});
  }

  if (pathname.endsWith("/csrf")) {
    return NextResponse.json({ csrfToken: "mock-csrf-token" });
  }

  return NextResponse.json(mockSession);
}

export async function POST(req) {
  return NextResponse.json({ message: "Sign out successful" });
}
