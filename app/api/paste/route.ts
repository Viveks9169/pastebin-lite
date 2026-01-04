import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { nanoid } from "nanoid";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { content, expiresInSeconds, maxViews } = body;

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const expiresAt =
      typeof expiresInSeconds === "number"
        ? new Date(Date.now() + expiresInSeconds * 1000)
        : null;

    const paste = await prisma.paste.create({
      data: {
        id: nanoid(8),
        content,
        expiresAt,
        remainingViews:
          typeof maxViews === "number" ? maxViews : null,
      },
    });

    return NextResponse.json({
      id: paste.id,
      url: `/paste/${paste.id}`,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
