import { describe, expect, it } from "vitest";
import { getUserByUsername, listStudyQuestions, recordSimulation, getStudyState, createCompetitionRound } from "./db";

describe.skipIf(!process.env.DATABASE_URL?.endsWith("/nucleo_qa"))("integridade das tentativas em QA", () => {
  it("a repetição do envio não duplica XP nem respostas", async () => {
    const root = (await getUserByUsername("paulo"))!;
    const item = (await listStudyQuestions(root.id, true)).questions[0];
    const questionId = "central-" + item.id;
    const data = {
      id: "qa-" + crypto.randomUUID(), total: 1, correct: 0, errors: 1, elapsedSeconds: 4,
      byDiscipline: {}, byBlock: {}, questionIds: [questionId],
      answers: [{ questionId, submittedAnswer: item.answer }],
    };
    const initial = await getStudyState(root.id);
    const first = await recordSimulation(root.id, data, true);
    const retry = await recordSimulation(root.id, data, true);
    expect(first.xp).toBe(initial.xp + 23);
    expect(retry.xp).toBe(first.xp);
    expect(retry.answers).toHaveLength(initial.answers.length + 1);
    const other = (await listStudyQuestions(root.id, true)).questions.find(q=>q.id!==item.id)!;
    const otherKey="central-"+other.id;
    await expect(recordSimulation(root.id,{
      ...data,questionIds:[otherKey],answers:[{questionId:otherKey,submittedAnswer:other.answer}]
    },true)).rejects.toThrow(/tentativa diferente/);
  });
  it("não abre rodada geral para aluno sem nenhum curso elegível", async () => {
    const root = (await getUserByUsername("paulo"))!;
    await expect(createCompetitionRound(root.id, undefined, [], false)).rejects.toThrow(/acesso ativo/);
  });
});
