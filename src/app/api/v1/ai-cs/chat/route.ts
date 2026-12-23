import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/modules/auth/session";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateTanyaRawatReply } from "@/modules/ai-concierge/service";
import { safeJsonParse } from "@/lib/format";

const chatSchema = z.object({
  sessionId: z.string().optional(),
  message: z.string().min(1, "Tulis pertanyaan Anda terlebih dahulu").max(800),
  context: z
    .object({
      categorySlug: z.string().optional(),
      serviceItemId: z.string().optional(),
      viewingProviderId: z.string().optional(),
      activeBookingId: z.string().optional(),
      candidateProviderIds: z.array(z.string()).optional(),
    })
    .optional(),
});

export async function GET(req: Request) {
  try {
    const user = await getSessionUser();
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    if (sessionId) {
      const session = await prisma.aiChatSession.findUnique({
        where: { id: sessionId },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      });
      if (!session) return NextResponse.json({ session: null, messages: [] });
      if (session.userId && user?.id !== session.userId) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }
      return NextResponse.json({
        session,
        messages: session.messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          safetyAlert: m.safetyAlert,
          actionCards: safeJsonParse(m.actionCardsJson, []),
          createdAt: m.createdAt,
        })),
      });
    }

    if (!user) {
      return NextResponse.json({ sessions: [] });
    }

    const sessions = await prisma.aiChatSession.findMany({
      where: { userId: user.id },
      include: {
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { updatedAt: "desc" },
      take: 10,
    });

    return NextResponse.json({ sessions });
  } catch (err) {
    console.error("[GET /api/v1/ai-cs/chat]", err);
    return NextResponse.json({ error: "Gagal memuat riwayat CS AI." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rl = checkRateLimit(`ai-cs:${user?.id || ip}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: `Batas pertanyaan Tanya RumaFix tercapai. Coba lagi dalam ${rl.retryAfterSec} detik.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Pesan tidak valid." },
        { status: 400 }
      );
    }

    const { message, context = {} } = parsed.data;
    let session = parsed.data.sessionId
      ? await prisma.aiChatSession.findUnique({
          where: { id: parsed.data.sessionId },
          include: { messages: { orderBy: { createdAt: "asc" }, take: 20 } },
        })
      : null;

    if (!session) {
      session = await prisma.aiChatSession.create({
        data: {
          userId: user?.id || null,
          contextJson: JSON.stringify(context),
        },
        include: { messages: true },
      });
    } else {
      await prisma.aiChatSession.update({
        where: { id: session.id },
        data: {
          contextJson: JSON.stringify({
            ...safeJsonParse(session.contextJson, {}),
            ...context,
          }),
          updatedAt: new Date(),
        },
      });
    }

    const userMsg = await prisma.aiChatMessage.create({
      data: {
        sessionId: session.id,
        role: "USER",
        content: message.trim(),
      },
    });

    const history = [
      ...session.messages.map((m) => ({ role: m.role, content: m.content })),
      { role: "USER", content: message.trim() },
    ];

    const reply = await generateTanyaRawatReply({
      message: message.trim(),
      context,
      history,
    });

    const assistantMsg = await prisma.aiChatMessage.create({
      data: {
        sessionId: session.id,
        role: "ASSISTANT",
        content: reply.content,
        safetyAlert: reply.safetyAlert,
        actionCardsJson: JSON.stringify(reply.actionCards),
      },
    });

    return NextResponse.json({
      sessionId: session.id,
      userMessage: userMsg,
      assistantMessage: {
        id: assistantMsg.id,
        role: "ASSISTANT",
        content: assistantMsg.content,
        safetyAlert: assistantMsg.safetyAlert,
        actionCards: reply.actionCards,
        engine: reply.engine,
        createdAt: assistantMsg.createdAt,
      },
    });
  } catch (err) {
    console.error("[POST /api/v1/ai-cs/chat]", err);
    return NextResponse.json(
      { error: "Tanya RumaFix sedang sibuk, silakan coba beberapa saat lagi." },
      { status: 500 }
    );
  }
}
