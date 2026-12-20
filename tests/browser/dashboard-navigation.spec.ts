import { expect, test } from "@playwright/test";

const fixture = "http://127.0.0.1:4174";
const classA = "20000000-0000-4000-8000-000000000001";

test("atalhos do painel levam a ações que correspondem aos seus rótulos", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${fixture}/dashboard`);

  await expect(
    page.getByRole("heading", { name: "Olá, Ana." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Escolher turma para chamada" }).click();
  await expect(page).toHaveURL(`${fixture}/portal/turmas`);
  await expect(page.getByRole("heading", { name: "Minhas turmas" })).toBeVisible();

  await page
    .locator(".dashboard-shortcuts")
    .getByRole("link", { name: "Chamadas recentes" })
    .click();
  await expect(page).toHaveURL(`${fixture}/portal/calendario`);
  await expect(
    page.getByRole("heading", { name: "Calendário de chamadas" }),
  ).toBeVisible();

  await page.locator(".panel .list-row").first().click();
  await expect(page).toHaveURL(
    new RegExp(`/portal/turmas/${classA}\\?term=1&module=attendance$`),
  );
  await expect(
    page.getByRole("button", { name: "Salvar frequência" }),
  ).toBeVisible();

  await page.goto(`${fixture}/dashboard`);
  await page
    .locator(".dashboard-shortcuts")
    .getByRole("link", { name: "Meu perfil" })
    .click();
  await expect(page).toHaveURL(`${fixture}/portal/perfil`);
  await expect(page.getByRole("heading", { name: "Perfil" })).toBeVisible();
});

test("busca e ações das turmas abrem a turma ou o resultado final correspondente", async ({
  page,
}) => {
  await page.goto(`${fixture}/dashboard`);
  const search = page.getByRole("searchbox", { name: "Pesquisar turmas" });

  await search.fill("tarde");
  await expect(page.locator(".class-card")).toHaveCount(1);
  await expect(
    page.locator(".class-card").getByRole("heading", { name: "5º Ano B" }),
  ).toBeVisible();

  await search.fill("não existe");
  await expect(page.getByRole("heading", { name: "Nenhuma turma encontrada." })).toBeVisible();

  await search.fill("");
  const classCard = page
    .locator(".class-card")
    .filter({ has: page.getByRole("heading", { name: "3º Ano A" }) });
  await classCard.getByRole("link", { name: "Acessar turma" }).click();
  await expect(page).toHaveURL(`${fixture}/portal/turmas/${classA}`);
  await expect(page.getByRole("heading", { name: "3º Ano A" })).toBeVisible();

  await page.goto(`${fixture}/dashboard`);
  const resultCard = page
    .locator(".class-card")
    .filter({ has: page.getByRole("heading", { name: "3º Ano A" }) });
  await resultCard.getByRole("link", { name: "Resultado final" }).click();
  await expect(page).toHaveURL(
    `${fixture}/portal/turmas/${classA}?section=results`,
  );
  await expect(
    page.getByRole("heading", { name: "Resultado final" }),
  ).toBeVisible();
});

test("aviso de aniversário abre a lista já filtrada para hoje", async ({
  page,
}) => {
  await page.goto(`${fixture}/dashboard`);
  await expect(
    page.getByRole("heading", { name: "Temos um aniversariante hoje!" }),
  ).toBeVisible();
  await expect(page.getByText("Alice Exemplo")).toBeVisible();

  await page.getByRole("link", { name: "Ver aniversariantes" }).click();
  await expect(page).toHaveURL(
    `${fixture}/portal/alunos?aniversarios=hoje`,
  );
  await expect(page.getByRole("heading", { name: "Alunos" })).toBeVisible();
  await expect(page.locator(".directory-table tbody tr")).toHaveCount(1);
  await expect(page.locator(".directory-table tbody")).toContainText(
    "Alice Exemplo",
  );
});

test("diretório filtra alunos e leva à consulta acadêmica individual", async ({
  page,
}) => {
  await page.goto(`${fixture}/portal/alunos`);
  await expect(page.locator(".directory-table tbody tr")).toHaveCount(5);

  const search = page.getByRole("searchbox", { name: "Pesquisar alunos" });
  await search.fill("diego");
  await expect(page.locator(".directory-table tbody tr")).toHaveCount(1);
  await expect(page.locator(".directory-table tbody")).toContainText(
    "Diego Exemplo",
  );

  await search.fill("");
  await page.getByRole("button", { name: /Aniversariantes de hoje/ }).click();
  await expect(page).toHaveURL(
    `${fixture}/portal/alunos?aniversarios=hoje`,
  );
  await expect(page.locator(".directory-table tbody tr")).toHaveCount(1);
  await page
    .getByRole("link", { name: "Notas e frequência de Alice Exemplo" })
    .click();
  await expect(page).toHaveURL(
    new RegExp(`/portal/turmas/${classA}\\?student=10000000-0000-4000-8000-000000000001$`),
  );
  await expect(
    page.getByRole("heading", { name: "Alice Exemplo" }),
  ).toBeVisible();
});

test("navegação lateral, menu mobile e sair levam às telas corretas", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const destinations = [
    ["Início", "/portal"],
    ["Minhas turmas", "/portal/turmas"],
    ["Alunos", "/portal/alunos"],
    ["Calendário", "/portal/calendario"],
    ["Perfil", "/portal/perfil"],
    ["Administração", "/portal/admin"],
  ];

  for (const [label, path] of destinations) {
    await page.goto(`${fixture}/dashboard`);
    await page
      .getByRole("navigation", { name: "Portal" })
      .getByRole("link", { name: label, exact: true })
      .click();
    await expect(page).toHaveURL(`${fixture}${path}`);
  }

  await page.goto(`${fixture}/dashboard`);
  await expect(
    page.getByRole("link", { name: "Site da escola" }),
  ).toHaveAttribute("href", "/");
  await page.getByRole("button", { name: "Sair da conta" }).click();
  await expect(page).toHaveURL(`${fixture}/portal/login`);
  await expect(
    page.getByRole("heading", { name: "Acesso ao portal" }),
  ).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${fixture}/dashboard`);
  const menu = page.getByRole("button", { name: "Abrir navegação" });
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page
    .getByRole("navigation", { name: "Portal" })
    .getByRole("link", { name: "Alunos", exact: true })
    .click();
  await expect(page).toHaveURL(`${fixture}/portal/alunos`);
  await expect(
    page.getByRole("button", { name: "Abrir navegação" }),
  ).toHaveAttribute("aria-expanded", "false");
});


test("seletor da Escola abre os dois portais e a prévia do aluno navega entre recursos", async ({
  page,
}) => {
  await page.goto(`${fixture}/portal-escola`);
  await expect(page.getByRole("heading", { name: "Portal Escolar." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Portal do Professor" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Portal do Aluno" })).toBeVisible();

  await page.getByRole("link", { name: /Entrar como professor/ }).click();
  await expect(page).toHaveURL(`${fixture}/portal/login`);
  await expect(page.getByRole("heading", { name: "Acesso ao portal" })).toBeVisible();

  await page.goto(`${fixture}/portal-escola`);
  await page.getByRole("link", { name: /Entrar como aluno ou responsável/ }).click();
  await expect(page).toHaveURL(`${fixture}/portal/aluno`);
  await expect(page.getByText(/Os dados exibidos são fictícios/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Olá, família!" })).toBeVisible();

  await page.getByRole("navigation", { name: "Navegação do aluno" }).getByRole("link", { name: /Notas/ }).click();
  await expect(page).toHaveURL(`${fixture}/portal/aluno/notas`);
  await expect(page.getByRole("heading", { name: "Notas e boletim" })).toBeVisible();

  await page.getByRole("navigation", { name: "Navegação do aluno" }).getByRole("link", { name: /Atividades/ }).click();
  await expect(page).toHaveURL(`${fixture}/portal/aluno/atividades`);
  await page.getByRole("button", { name: "Pendentes" }).click();
  await expect(page.getByText("Leitura: histórias do nosso lugar")).toBeVisible();
  await expect(page.getByText("Desafios de adição")).toHaveCount(0);

  await page.getByRole("navigation", { name: "Navegação do aluno" }).getByRole("link", { name: /Avisos/ }).click();
  await expect(page).toHaveURL(`${fixture}/portal/aluno/avisos`);
  await expect(page.getByRole("heading", { name: "Avisos da escola" })).toBeVisible();
});


test("turmas exigem escolha antes do bimestre e justificativa é opcional", async ({ page }) => {
  await page.goto(`${fixture}/portal/turmas`);
  await expect(page.getByRole("heading", { name: "Minhas turmas" })).toBeVisible();
  await expect(page.getByText("I Bimestre")).toHaveCount(0);
  await page.getByRole("link", { name: "Abrir turma 3º Ano A" }).click();
  await expect(page).toHaveURL(`${fixture}/portal/turmas/${classA}`);
  await expect(page.getByRole("button", { name: "Abrir I Bimestre" })).toBeVisible();
  await page.getByRole("button", { name: "Abrir I Bimestre" }).click();
  await page.getByRole("button", { name: /Frequência diária/ }).click();
  await page.getByLabel("Falta justificada").first().check();
  await expect(page.getByLabel(/Motivo da falta justificada/)).toBeVisible();
  await page.getByLabel(/Motivo da falta justificada/).fill("Consulta médica");
  await expect(page.getByRole("button", { name: "Salvar frequência" })).toBeVisible();
});
