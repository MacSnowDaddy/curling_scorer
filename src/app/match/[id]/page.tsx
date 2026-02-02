"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { RinkPicker } from "@/components/RinkPicker";
import { Button, Card, Input, Label, Select, Small, Textarea } from "@/components/ui";
import { newId, nowIso } from "@/lib/ids";
import { labelTeam, matchDisplayTitle, totalScore } from "@/lib/scoring";
import { useAppData } from "@/lib/useAppData";
import type { EndScore, Shot, TeamSide } from "@/lib/types";

function toInt(value: string, fallback: number) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

export default function MatchDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const matchId = params.id;

  const { data, setData } = useAppData();
  const match = useMemo(() => data.matches.find((m) => m.id === matchId) ?? null, [data.matches, matchId]);

  function updateEndScore(matchId: string, end: number, next: EndScore) {
    const now = nowIso();
    setData((current) => {
      const matches = current.matches.map((m) => {
        if (m.id !== matchId) return m;
        const ends = m.ends.filter((e) => e.end !== end);
        ends.push(next);
        ends.sort((a, b) => a.end - b.end);
        return { ...m, updatedAt: now, ends };
      });
      return { ...current, matches };
    });
  }

  const shots = useMemo(() => {
    return data.shots
      .filter((s) => s.matchId === matchId)
      .sort((a, b) => (a.end !== b.end ? a.end - b.end : a.stone - b.stone));
  }, [data.shots, matchId]);

  const [draftEnd, setDraftEnd] = useState(1);
  const [draftStone, setDraftStone] = useState(1);
  const [draftTeam, setDraftTeam] = useState<TeamSide>("A");
  const [draftPos, setDraftPos] = useState<Shot["position"]>(null);
  const [draftNote, setDraftNote] = useState("");

  if (!match) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Card title="試合が見つかりません">
          <div className="flex items-center justify-between gap-3">
            <Small>このIDの試合は存在しないか、削除されています。</Small>
            <Button onClick={() => router.push("/matches")}>試合一覧へ</Button>
          </div>
        </Card>
      </main>
    );
  }

  const score = totalScore(match.ends);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <div className="mb-1 text-xs text-neutral-600">
            <Link href="/matches" className="underline">
              試合一覧
            </Link>
            <span className="mx-2">/</span>
            <span>投球記録/確認</span>
          </div>
          <h1 className="text-xl font-semibold text-neutral-900">{matchDisplayTitle(match)}</h1>
          <div className="mt-1 text-sm text-neutral-600">
            スコア {score.teamA}-{score.teamB} / 会場 {match.venue || "-"} / シート {match.sheet || "-"}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={() => {
              const blob = new Blob([JSON.stringify({ match, shots }, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `curling_match_${match.id}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            JSON出力
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title="1投を記録">
            <div className="grid gap-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>エンド</Label>
                  <Select value={String(draftEnd)} onChange={(e) => setDraftEnd(toInt(e.target.value, 1))}>
                    {Array.from({ length: 12 }).map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>ストーン番号</Label>
                  <Select value={String(draftStone)} onChange={(e) => setDraftStone(toInt(e.target.value, 1))}>
                    {Array.from({ length: 16 }).map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>チーム</Label>
                  <Select value={draftTeam} onChange={(e) => setDraftTeam(e.target.value as TeamSide)}>
                    <option value="A">A: {labelTeam("A", match)}</option>
                    <option value="B">B: {labelTeam("B", match)}</option>
                  </Select>
                </div>
              </div>

              <RinkPicker value={draftPos} onChange={setDraftPos} />

              <div>
                <Label>メモ（任意）</Label>
                <Textarea value={draftNote} onChange={(e) => setDraftNote(e.target.value)} placeholder="例: ガード、ボタン横、テイクアウト後に残った など" />
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    const now = nowIso();
                    const shot: Shot = {
                      id: newId(),
                      matchId,
                      end: draftEnd,
                      stone: draftStone,
                      team: draftTeam,
                      position: draftPos,
                      note: draftNote.trim(),
                      createdAt: now,
                      updatedAt: now,
                    };

                    setData((current) => {
                      const matches = current.matches.map((m) => (m.id === matchId ? { ...m, updatedAt: now } : m));
                      return {
                        ...current,
                        matches,
                        shots: [...current.shots, shot],
                      };
                    });
                    setDraftNote("");
                  }}
                >
                  追加
                </Button>
                <Button variant="ghost" onClick={() => setDraftPos(null)}>
                  位置クリア
                </Button>
              </div>
            </div>
          </Card>

          <div className="mt-4">
            <Card title={`投球一覧（${shots.length}）`}>
              <div className="grid gap-2">
                {shots.length === 0 ? <Small>まだ投球がありません。</Small> : null}
                {shots.map((s) => (
                  <div key={s.id} className="flex items-start justify-between gap-3 rounded-lg border border-neutral-200 p-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-neutral-900">
                        End {s.end} / Stone {s.stone} / {labelTeam(s.team, match)}
                      </div>
                      <div className="mt-1 text-xs text-neutral-600">
                        位置: {s.position ? `x=${s.position.x.toFixed(2)}, y=${s.position.y.toFixed(2)}` : "未記録"}
                      </div>
                      {s.note ? <div className="mt-1 text-xs text-neutral-700">{s.note}</div> : null}
                    </div>
                    <div className="shrink-0">
                      <Button
                        variant="danger"
                        onClick={() => {
                          if (!confirm("この投球を削除しますか？")) return;
                          const now = nowIso();
                          setData((current) => {
                            const matches = current.matches.map((m) => (m.id === matchId ? { ...m, updatedAt: now } : m));
                            return {
                              ...current,
                              matches,
                              shots: current.shots.filter((x) => x.id !== s.id),
                            };
                          });
                        }}
                      >
                        削除
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        <div>
          <Card title="エンドスコア">
            <div className="grid gap-3">
              <Small>各エンドの得点を入力してください（合計は上部に反映）</Small>

              <div className="grid gap-2">
                {Array.from({ length: 10 }).map((_, i) => {
                  const end = i + 1;
                  const existing = match.ends.find((e) => e.end === end) ?? { end, teamA: 0, teamB: 0 };
                  return (
                    <div key={end} className="grid grid-cols-3 items-center gap-2 rounded-lg border border-neutral-200 p-2">
                      <div className="text-sm font-medium text-neutral-900">End {end}</div>
                      <Input
                        inputMode="numeric"
                        value={String(existing.teamA)}
                        onChange={(e) => {
                          const next = Math.max(0, toInt(e.target.value, 0));
                          updateEndScore(matchId, end, { ...existing, teamA: next });
                        }}
                        placeholder="A"
                      />
                      <Input
                        inputMode="numeric"
                        value={String(existing.teamB)}
                        onChange={(e) => {
                          const next = Math.max(0, toInt(e.target.value, 0));
                          updateEndScore(matchId, end, { ...existing, teamB: next });
                        }}
                        placeholder="B"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-lg bg-neutral-50 p-3">
                <div className="text-sm font-semibold text-neutral-900">合計</div>
                <div className="text-sm font-semibold text-neutral-900">
                  {labelTeam("A", match)} {score.teamA} - {score.teamB} {labelTeam("B", match)}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}
