-- CreateTable
CREATE TABLE "itens_checklist" (
    "id" SERIAL NOT NULL,
    "texto" TEXT NOT NULL,
    "concluido" BOOLEAN NOT NULL DEFAULT false,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tarefa_id" INTEGER NOT NULL,

    CONSTRAINT "itens_checklist_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "itens_checklist_tarefa_id_idx" ON "itens_checklist"("tarefa_id");

-- AddForeignKey
ALTER TABLE "itens_checklist" ADD CONSTRAINT "itens_checklist_tarefa_id_fkey" FOREIGN KEY ("tarefa_id") REFERENCES "tarefas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

