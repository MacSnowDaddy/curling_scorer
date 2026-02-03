"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, Card, Input, Label, Select, Small } from "@/components/ui";
import { newId, nowIso } from "@/lib/ids";
import { totalScore, matchDisplayTitle } from "@/lib/scoring";
import { useAppData } from "@/lib/useAppData";
import type { Match, TeamSide } from "@/lib/types";

function createEmptyMatch(): Match {
  const now = nowIso();
  return {
    id: newId(),
    teamAName: "",
    teamBName: "",
    venue: "",
    sheet: "",
    firstThrowTeam: "A",
    createdAt: now,
    updatedAt: now,
    ends: [],
  };
}

export default function MatchesPage() {
  const { data, setData } = useAppData();
  const [draft, setDraft] = useState<Match>(() => createEmptyMatch());

  const matchesSorted = useMemo(() => {
    return [...data.matches].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  }, [data.matches]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900">試合一覧</h1>
          <p className="mt-1 text-sm text-neutral-600">試合を選んで投球記録/確認へ</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="新規試合作成">
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>チーム名（A）</Label>
                <Input
                  value={draft.teamAName}
                  placeholder="Team A"
                  onChange={(e) => setDraft((d) => ({ ...d, teamAName: e.target.value }))}
                />
              </div>
              <div>
                <Label>チーム名（B）</Label>
                <Input
                  value={draft.teamBName}
                  placeholder="Team B"
                  onChange={(e) => setDraft((d) => ({ ...d, teamBName: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>会場</Label>
                <Input
                  value={draft.venue}
                  placeholder="例: 〇〇アリーナ"
                  onChange={(e) => setDraft((d) => ({ ...d, venue: e.target.value }))}
                />
              </div>
              <div>
                <Label>シート</Label>
                <Input
                  value={draft.sheet}
                  placeholder="例: A"
                  onChange={(e) => setDraft((d) => ({ ...d, sheet: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <Label>投球順（各エンドの1投目）</Label>
              <Select
                value={draft.firstThrowTeam}
                onChange={(e) => setDraft((d) => ({ ...d, firstThrowTeam: e.target.value as TeamSide }))}
              >
                <option value="A">A → B → A → …</option>
                <option value="B">B → A → B → …</option>
              </Select>
              <Small>ストーン番号に応じてチームを交互に自動割当します。</Small>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={() => {
                  const now = nowIso();
                  const match: Match = {
                    ...draft,
                    updatedAt: now,
                    createdAt: now,
                    teamAName: draft.teamAName.trim(),
                    teamBName: draft.teamBName.trim(),
                    venue: draft.venue.trim(),
                    sheet: draft.sheet.trim(),
                  };
                  setData((current) => ({ ...current, matches: [match, ...current.matches] }));
                  setDraft(createEmptyMatch());
                }}
              >
                作成
              </Button>
              <Button
                variant="ghost"
                onClick={() => setDraft(createEmptyMatch())}
              >
                クリア
              </Button>
            </div>
          </div>
        </Card>

        <Card title={`試合（${matchesSorted.length}）`}>
          <div className="grid gap-3">
            {matchesSorted.length === 0 ? (
              <Small>まだ試合がありません。左から作成してください。</Small>
            ) : null}

            {matchesSorted.map((m) => {
              const score = totalScore(m.ends);
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-neutral-900">
                      {matchDisplayTitle(m)}
                    </div>
                    <div className="mt-1 text-xs text-neutral-600">
                      スコア {score.teamA}-{score.teamB} / 会場 {m.venue || "-"} / シート {m.sheet || "-"}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Link href={`/match/${m.id}`}>
                      <Button>開く</Button>
                    </Link>
                    <Button
                      variant="danger"
                      onClick={() => {
                        if (!confirm("この試合を削除しますか？（投球記録も削除されます）")) return;
                        setData((current) => ({
                          ...current,
                          matches: current.matches.filter((x) => x.id !== m.id),
                          shots: current.shots.filter((s) => s.matchId !== m.id),
                        }));
                      }}
                    >
                      削除
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </main>
  );
}
