import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // ✅ FIX: await params
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { error: "Missing paste id" },
        { status: 400 }
      );
    }

    const paste = await prisma.paste.findUnique({
      where: { id },
    });

    if (!paste) {
      return NextResponse.json(
        { error: "Paste not found" },
        { status: 404 }
      );
    }

    // TTL check
    if (paste.expiresAt && paste.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Paste expired" },
        { status: 410 }
      );
    }

    // View limit check
    if (paste.remainingViews !== null && paste.remainingViews <= 0) {
      return NextResponse.json(
        { error: "Paste view limit reached" },
        { status: 410 }
      );
    }

    // Decrement views
    if (paste.remainingViews !== null) {
      await prisma.paste.update({
        where: { id },
        data: {
          remainingViews: paste.remainingViews - 1,
        },
      });
    }

    return NextResponse.json({
      id: paste.id,
      content: paste.content,
      remainingViews:
        paste.remainingViews !== null
          ? paste.remainingViews - 1
          : null,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
