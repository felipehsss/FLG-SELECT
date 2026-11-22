const customers = [
  ['Mariana Costa', '11988400001', 'Volkswagen', 'Polo', 'FKX2J18', 2022, 'Prata'],
  ['Rafael Almeida', '11988400002', 'Honda', 'Civic', 'BZL4C72', 2020, 'Preto'],
  ['Paulo Ribeiro', '11988400003', 'Fiat', 'Strada', 'GAH8B21', 2023, 'Branco'],
  ['Camila Oliveira', '11988400004', 'Chevrolet', 'Onix', 'FKM9A44', 2021, 'Cinza'],
  ['Lucas Ferreira', '11988400005', 'Toyota', 'Corolla', 'DQR3D29', 2022, 'Prata'],
  ['Beatriz Martins', '11988400006', 'Hyundai', 'HB20', 'ENV7F03', 2024, 'Branco'],
  ['André Santos', '11988400007', 'Jeep', 'Renegade', 'CFB9H18', 2020, 'Verde'],
  ['Juliana Barbosa', '11988400008', 'Renault', 'Kwid', 'HGG1G45', 2023, 'Branco'],
];

export async function seed(client, hash) {
  const count = await client.query('SELECT 1 FROM usuarios LIMIT 1');
  if (count.rowCount) return;

  const password = await hash('Oficina2026', 12);
  const users = await client.query(`
    INSERT INTO usuarios (nome, email, senha_hash, perfil)
    VALUES ('Renata Lima', 'gerente@flgselect.local', $1, 'GERENTE'),
           ('Diego Santos', 'funcionario@flgselect.local', $1, 'FUNCIONARIO')
    RETURNING id`, [password]);
  const [manager, employee] = users.rows.map(({ id }) => id);
  const garage = [];
  for (const [name, phone, brand, model, plate, year, color] of customers) {
    const customer = await client.query('INSERT INTO clientes (nome, telefone) VALUES ($1, $2) RETURNING id', [name, phone]);
    const customerId = customer.rows[0].id;
    const vehicle = await client.query(`
      INSERT INTO veiculos (cliente_id, marca, modelo, placa, ano, cor)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`, [customerId, brand, model, plate, year, color]);
    garage.push([customerId, vehicle.rows[0].id]);
  }

  async function order(index, description, status, amount, month, dueOffset, received, assignee) {
    const [customerId, vehicleId] = garage[index];
    const result = await client.query(`
      WITH dates AS (
        SELECT (now() AT TIME ZONE 'America/Sao_Paulo')::date AS today,
          (date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo') - $6::int * interval '1 month')::date AS month
      )
      INSERT INTO ordens (cliente_id, veiculo_id, criado_por, responsavel_id, descricao, status, abertura, prazo,
                          finalizada_em, recebida_em, recebido_por)
      SELECT $1::int, $2::int, $3::int, $4::int, $5::text, $7::text,
        CASE WHEN $7::text = 'FINALIZADA' THEN month - 2 ELSE today - 3 END,
        CASE WHEN $7::text = 'FINALIZADA' THEN month + 2 ELSE today + $8::int END,
        CASE WHEN $7::text = 'FINALIZADA' THEN month::timestamp AT TIME ZONE 'America/Sao_Paulo' END,
        CASE WHEN $9::boolean THEN month::timestamp AT TIME ZONE 'America/Sao_Paulo' END,
        CASE WHEN $9::boolean THEN $3::int END
      FROM dates RETURNING id`, [customerId, vehicleId, manager, assignee, description, month, status, dueOffset, received]);
    const id = result.rows[0].id;
    const service = Math.round(amount * 0.55);
    await client.query(`
      INSERT INTO itens_ordem (ordem_id, tipo, descricao, quantidade, valor_centavos)
      VALUES ($1, 'SERVICO', $2, 1, $3), ($1, 'PECA', 'Peças e materiais', 1, $4)`, [id, description, service, amount - service]);
  }

  for (const [month, amount] of [[5, 294000], [4, 420000], [3, 365000], [2, 530000], [1, 488000]]) {
    await order(month % 8, 'Manutenção preventiva', 'FINALIZADA', amount, month, 0, true, employee);
  }
  await order(7, 'Revisão de suspensão', 'FINALIZADA', 182000, 0, 0, true, employee);
  await order(6, 'Troca de óleo e filtros', 'FINALIZADA', 92000, 0, 0, true, manager);
  await order(5, 'Revisão elétrica', 'FINALIZADA', 138000, 0, 0, true, employee);
  await order(4, 'Troca da correia dentada', 'FINALIZADA', 175000, 0, 0, true, employee);
  await order(6, 'Diagnóstico de motor', 'ABERTA', 29000, 0, 5, false, manager);
  await order(7, 'Alinhamento e balanceamento', 'ABERTA', 34000, 0, 2, false, employee);
  await order(5, 'Revisão do ar-condicionado', 'AGUARDANDO_PECAS', 76000, 0, 0, false, employee);
  await order(4, 'Troca de amortecedores', 'EM_ANDAMENTO', 146000, 0, 3, false, manager);
  await order(4, 'Troca de óleo e filtros', 'FINALIZADA', 54000, 0, 0, false, employee);
  await order(3, 'Diagnóstico de injeção eletrônica', 'ABERTA', 32000, 0, 4, false, employee);
  await order(2, 'Troca do kit de embreagem', 'AGUARDANDO_PECAS', 164000, 0, -1, false, manager);
  await order(1, 'Revisão do sistema de freios', 'EM_ANDAMENTO', 89000, 0, 1, false, employee);
  await order(0, 'Revisão preventiva de 40.000 km', 'ABERTA', 75000, 0, 2, false, employee);
}
