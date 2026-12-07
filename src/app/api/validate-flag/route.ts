import { NextResponse } from "next/server";
import { TRACKS } from "@/data/tracks";

export async function POST(req: Request) {
  try {
    const { challengeId, flag } = await req.json();

    if (!challengeId || typeof flag !== "string") {
      return NextResponse.json({ valid: false, error: "Dados inválidos" }, { status: 400 });
    }

    for (const track of TRACKS) {
      for (const mod of track.modules) {
        const challenge = mod.challenges.find((c) => c.id === challengeId);
        if (challenge) {
          const valid = challenge.flag.trim() === flag.trim();
          return NextResponse.json({
            valid,
            xp: valid ? challenge.xp : 0,
            badge: valid ? track.badge : undefined,
          });
        }
      }
    }

    return NextResponse.json({ valid: false, error: "Desafio não encontrado" }, { status: 404 });
  } catch {
    return NextResponse.json({ valid: false, error: "Erro ao validar flag" }, { status: 500 });
  }
}
