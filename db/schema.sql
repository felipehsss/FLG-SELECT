CREATE TABLE IF NOT EXISTS usuarios (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL,
  email text NOT NULL UNIQUE,
  senha_hash text NOT NULL,
  perfil text NOT NULL CHECK (perfil IN ('GERENTE', 'FUNCIONARIO')),
  ativo boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS sessoes (
  token_hash text PRIMARY KEY,
  usuario_id integer NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira_em timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS tentativas_login (
  email text PRIMARY KEY,
  falhas integer NOT NULL DEFAULT 0,
  bloqueado_ate timestamptz
);

CREATE TABLE IF NOT EXISTS clientes (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome text NOT NULL,
  telefone text NOT NULL CHECK (telefone ~ '^[0-9]{10,11}$'),
  documento text UNIQUE CHECK (documento IS NULL OR documento ~ '^([0-9]{11}|[0-9]{14})$'),
  email text,
  criado_em timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS veiculos (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id integer NOT NULL REFERENCES clientes(id),
  placa text NOT NULL UNIQUE CHECK (placa ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$'),
  marca text NOT NULL,
  modelo text NOT NULL,
  ano integer CHECK (ano >= 1950),
  cor text,
  UNIQUE (id, cliente_id)
);

CREATE TABLE IF NOT EXISTS ordens (
  id integer GENERATED ALWAYS AS IDENTITY (START WITH 1001) PRIMARY KEY,
  cliente_id integer NOT NULL REFERENCES clientes(id),
  veiculo_id integer NOT NULL,
  criado_por integer NOT NULL REFERENCES usuarios(id),
  responsavel_id integer NOT NULL REFERENCES usuarios(id),
  descricao text NOT NULL CHECK (btrim(descricao) <> ''),
  status text NOT NULL DEFAULT 'ABERTA' CHECK (status IN ('ABERTA', 'EM_ANDAMENTO', 'AGUARDANDO_PECAS', 'FINALIZADA')),
  abertura date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Sao_Paulo')::date,
  prazo date NOT NULL,
  finalizada_em timestamptz,
  recebida_em timestamptz,
  recebido_por integer REFERENCES usuarios(id),
  UNIQUE (id, cliente_id),
  FOREIGN KEY (veiculo_id, cliente_id) REFERENCES veiculos(id, cliente_id),
  CHECK (prazo >= abertura),
  CHECK ((status = 'FINALIZADA') = (finalizada_em IS NOT NULL)),
  CHECK ((recebida_em IS NULL) = (recebido_por IS NULL)),
  CHECK (recebida_em IS NULL OR (finalizada_em IS NOT NULL AND recebida_em >= finalizada_em))
);

CREATE TABLE IF NOT EXISTS itens_ordem (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ordem_id integer NOT NULL REFERENCES ordens(id) ON DELETE CASCADE,
  tipo text NOT NULL CHECK (tipo IN ('SERVICO', 'PECA')),
  descricao text NOT NULL CHECK (btrim(descricao) <> ''),
  quantidade integer NOT NULL CHECK (quantidade BETWEEN 1 AND 999),
  valor_centavos integer CHECK (valor_centavos BETWEEN 0 AND 99999999)
);

CREATE INDEX IF NOT EXISTS ordens_responsavel_idx ON ordens (responsavel_id, id DESC);
CREATE INDEX IF NOT EXISTS ordens_cliente_idx ON ordens (cliente_id, id DESC);
CREATE INDEX IF NOT EXISTS ordens_veiculo_idx ON ordens (veiculo_id, id DESC);
CREATE INDEX IF NOT EXISTS ordens_recebida_idx ON ordens (recebida_em) WHERE recebida_em IS NOT NULL;
CREATE INDEX IF NOT EXISTS itens_ordem_idx ON itens_ordem (ordem_id);

CREATE OR REPLACE VIEW totais_ordem AS
SELECT ordem_id, SUM(quantidade::bigint * valor_centavos) AS total_centavos
FROM itens_ordem
GROUP BY ordem_id;
