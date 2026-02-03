"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { RinkPicker } from "@/components/RinkPicker";
import { StoneDot } from "@/components/StoneDot";
import { Button, Card, Input, Label, Select, Small, Textarea } from "@/components/ui";
import { applyMoves, computeHouseAfter, teamForStone } from "@/lib/house";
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
  const [draftPos, setDraftPos] = useState<Shot["position"]>(null);
  const [draftNote, setDraftNote] = useState("");

  const [draftMoves, setDraftMoves] = useState<NonNullable<Shot["moves"]>>([]);
  const [selectedStoneToMove, setSelectedStoneToMove] = useState<number | null>(null);

  const firstThrowTeam: TeamSide = match?.firstThrowTeam ?? "A";

  const houseBeforeDraft = useMemo(() => {
    const shotsInEnd = shots.filter((s) => s.end === draftEnd);
    return computeHouseAfter(shotsInEnd, draftStone, firstThrowTeam);
  }, [draftEnd, draftStone, firstThrowTeam, shots]);

  const housePreview = useMemo(() => {
    return applyMoves(houseBeforeDraft, draftMoves, firstThrowTeam);
  }, [draftMoves, firstThrowTeam, houseBeforeDraft]);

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
  const draftTeam = teamForStone(draftStone, firstThrowTeam);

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
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-neutral-700">
            <span className="inline-flex items-center gap-2">
              <StoneDot team="A" size="sm" /> {labelTeam("A", match)}
            </span>
            <span className="inline-flex items-center gap-2">
              <StoneDot team="B" size="sm" /> {labelTeam("B", match)}
            </span>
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
                  <Label>チーム（交互）</Label>
                  <div className="flex h-10 items-center gap-2 rounded-lg border border-neutral-300 bg-neutral-50 px-3 text-sm text-neutral-900">
                    <StoneDot team={draftTeam} />
                    <span>{labelTeam(draftTeam, match)}</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-2 rounded-xl border border-neutral-200 bg-white p-3">
                <div className="text-xs font-medium text-neutral-700">投球順設定</div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>各エンドの1投目</Label>
                    <Select
                      value={firstThrowTeam}
                      onChange={(e) => {
                        const nextFirst = e.target.value as TeamSide;
                        const now = nowIso();
                        setData((current) => ({
                          ...current,
                          matches: current.matches.map((m) =>
                            m.id === matchId ? { ...m, updatedAt: now, firstThrowTeam: nextFirst } : m,
                          ),
                        }));
                      }}
                    >
                      <option value="A">A → B → A → …</option>
                      <option value="B">B → A → B → …</option>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Small>ストーン番号に応じて自動で交互になります。</Small>
                  </div>
                </div>
              </div>

              <RinkPicker
                value={draftPos}
                onChange={(pos) => {
                  if (selectedStoneToMove !== null) {
                    setDraftMoves((current) => {
                      const filtered = current.filter((m) => m.stone !== selectedStoneToMove);
                      return [...filtered, { stone: selectedStoneToMove, position: pos }].sort(
                        (a, b) => a.stone - b.stone,
                      );
                    });
                    return;
                  }
                  setDraftPos(pos);
                }}
                onPickStone={(stone) => {
                  setSelectedStoneToMove(stone);
                }}
                team={draftTeam}
                stones={housePreview.map((s) => ({ position: s.position, team: s.team, stone: s.stone }))}
              />

              <div className="rounded-xl border border-neutral-200 bg-white p-3">
                <div className="mb-2 text-xs font-medium text-neutral-700">衝突で動いた石（手動調整）</div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-xs text-neutral-600">選択中:</div>
                  {selectedStoneToMove === null ? (
                    <div className="text-xs font-medium text-neutral-900">なし</div>
                  ) : (
                    <div className="inline-flex items-center gap-2 rounded-lg bg-neutral-50 px-2 py-1">
                      <StoneDot team={teamForStone(selectedStoneToMove, firstThrowTeam)} size="sm" />
                      <span className="text-xs font-medium text-neutral-900">Stone {selectedStoneToMove}</span>
                    </div>
                  )}

                  <Button variant="ghost" onClick={() => setSelectedStoneToMove(null)}>
                    選択解除
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      if (selectedStoneToMove === null) return;
                      setDraftMoves((current) => {
                        const filtered = current.filter((m) => m.stone !== selectedStoneToMove);
                        return [...filtered, { stone: selectedStoneToMove, position: null }].sort(
                          (a, b) => a.stone - b.stone,
                        );
                      });
                    }}
                    disabled={selectedStoneToMove === null}
                  >
                    アウト（取り除き）
                  </Button>
                </div>

                <Small>
                  石をクリックして選択 → 空いている場所をクリックで移動。投球石の位置を入力したいときは選択解除してください。
                </Small>

                {draftMoves.length > 0 ? (
                  <div className="mt-2 grid gap-2">
                    {draftMoves
                      .slice()
                      .sort((a, b) => a.stone - b.stone)
                      .map((m) => (
                        <div
                          key={m.stone}
                          className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-2"
                        >
                          <div className="flex items-center gap-2 text-xs">
                            <StoneDot team={teamForStone(m.stone, firstThrowTeam)} size="sm" />
                            <span className="font-medium text-neutral-900">Stone {m.stone}</span>
                            <span className="text-neutral-600">
                              {m.position
                                ? `→ x=${m.position.x.toFixed(2)}, y=${m.position.y.toFixed(2)}`
                                : "→ アウト"}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            onClick={() => setDraftMoves((current) => current.filter((x) => x.stone !== m.stone))}
                          >
                            取消
                          </Button>
                        </div>
                      ))}
                  </div>
                ) : null}
              </div>

              <div>
                <Label>メモ（任意）</Label>
                <Textarea value={draftNote} onChange={(e) => setDraftNote(e.target.value)} placeholder="例: ガード、ボタン横、テイクアウト後に残った など" />
              </div>

              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                <div className="mb-2 text-xs font-medium text-neutral-700">ボタンの意味</div>
                <div className="grid gap-1 text-xs text-neutral-600">
                  <div>・保存：この1投を記録（次へは進まない）</div>
                  <div>・保存して次へ：記録してストーン番号を次へ進める</div>
                  <div>・スキップ（次へ）：記録せず次へ進める</div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    onClick={() => {
                      saveShot();
                      setDraftNote("");
                      setDraftPos(null);
                      setDraftMoves([]);
                      setSelectedStoneToMove(null);
                      goNextShot();
                    }}
                  >
                    保存して次へ
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      saveShot();
                    }}
                  >
                    保存
                  </Button>
                  <Button variant="ghost" onClick={() => setDraftPos(null)}>
                    位置クリア
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      if (draftPos || draftNote.trim()) {
                        if (!confirm("この投球は保存されません。次の1投へ進みますか？")) return;
                      }
                      setDraftNote("");
                      setDraftPos(null);
                      setDraftMoves([]);
                      setSelectedStoneToMove(null);
                      goNextShot();
                    }}
                  >
                    スキップ（次へ）
                  </Button>
                </div>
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
                      <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
                        <StoneDot team={s.team} />
                        <span>
                          End {s.end} / Stone {s.stone} / {labelTeam(s.team, match)}
                        </span>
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

  function goNextShot() {
    const nextStone = draftStone + 1;
    if (nextStone <= 16) {
      setDraftStone(nextStone);
      return;
    }
    setDraftStone(1);
    setDraftEnd((e) => Math.min(12, e + 1));
  }

  function saveShot() {
    const now = nowIso();
    const shot: Shot = {
      id: newId(),
      matchId,
      end: draftEnd,
      stone: draftStone,
      team: draftTeam,
      position: draftPos,
      moves: draftMoves,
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
  }
}
