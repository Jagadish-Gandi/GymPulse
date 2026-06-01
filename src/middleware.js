import { NextResponse } from "next/server";

export function middleware() {
  // Pass-through all requests without any authentication check
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
