import { NextResponse } from "next/server";
import prisma, { runQuery } from "@/lib/prisma";
import { mockDb } from "@/lib/mockDb";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("query") || "";
    const status = searchParams.get("status") || "";
    const role = searchParams.get("role") || "";

    const queryFn = async () => {
      const where = {};
      if (status) where.status = status;
      if (role) where.role = role;
      if (search) {
        where.OR = [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { registrationNumber: { contains: search, mode: "insensitive" } }
        ];
      }

      const users = await prisma.user.findMany({
        where,
        select: {
          id: true,
          registrationNumber: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          lastLogin: true
        },
        orderBy: { createdAt: "desc" }
      });
      return NextResponse.json(users);
    };

    const fallbackFn = () => {
      let list = mockDb.getUsers();
      if (role) list = list.filter(u => u.role === role);
      if (status) list = list.filter(u => u.status === status);
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(u => 
          u.name.toLowerCase().includes(s) || 
          u.email.toLowerCase().includes(s) || 
          u.registrationNumber.toLowerCase().includes(s)
        );
      }
      return NextResponse.json(list);
    };

    return await runQuery(queryFn, fallbackFn);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
