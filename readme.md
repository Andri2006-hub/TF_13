# Projeto Desenvolvimento Web - Bimestre 2

## Atividade da Aula 13

Este repositório inclui as soluções da atividade de Aula 13:

- `app/Commands/ListTablesCommand.js` — command para listar todas as tabelas do banco usando SQL.
- `database/migrations/005_add_state_to_addresses_table.js` — migration que adiciona a coluna `state` nullable na tabela `addresses`.

---

## Instalação e Execução

Siga os passos abaixo para rodar o projeto localmente:

### 1. Clonar o repositório:

```sh
git clone https://github.com/luan-tavares/unifaat-2026-dw-project
```

### 2. Entrar na pasta do projeto:

```sh
cd unifaat-2026-dw-project
```

### 3. Instalar as dependências:

```sh
npm install
```

### 4. Copiar o arquivo `.env`:

Linux / Mac:
```sh
cp .env.example .env
```

Windows (CMD):
```sh
copy .env.example .env
```

### 5. Editar o arquivo `.env` e definir as variáveis necessárias:

```env
POSTGRES_HOST=localhost
POSTGRES_DB=unifaat_dw
POSTGRES_PORT=6789
POSTGRES_USER=unifaat_user
POSTGRES_PASSWORD=250506

NODE_WEB_PORT=3000
JWT_SECRET=Fusca
```

---

## 📦 Containers Docker

| Container             | Host              | Porta Interna | Porta Externa (localhost) |
|-----------------------|-------------------|---------------|---------------------------|
| postgres-container    | postgres_host     | 5432          | 6789                      |
| nodeweb-container     | nodeweb_host      | 3000          | -                         |
| nodecommand-container | nodecommand_host  | -             | -                         |
| nginx-container       | nginx-container   | 80            | 8080                      |

### Executar Commands no Docker

Para executar um comando dentro do container (ex: migrate):

```sh
docker compose exec nodeweb-container node _command.js migrate
```

Ou sem precisar parar os containers (efêmero):

```sh
docker compose run --rm nodeweb-container node _command.js seed
```

---

## 📋 Descrição das Pastas

- **`app/`** - Regras de negócio da aplicação
  - **`Commands/`** - Comandos CLI (migrations, seeds, etc)
  - **`Http/Controllers/`** - Controllers que tratam as rotas HTTP
  - **`Http/Middlewares/`** - Middlewares de autenticação e validação
  - **`Models/`** - Modelos Sequelize para ORM

- **`bootstrap/`** - Inicialização da aplicação

- **`database/`** - Banco de dados
  - **`connections/`** - Conexões com Postgres e Sequelize
  - **`migrations/`** - Scripts de criação de tabelas (versionados)
  - **`seeds/`** - Scripts de população inicial do banco

- **`docker/`** - Configurações Docker
  - **`postgres/init/`** - Scripts SQL de inicialização

- **`routes/`** - Definição de rotas HTTP
- **`storage/`** - Armazenamento de arquivos enviados
- **`tests/`** - Testes automatizados usando assert nativo
- **`utils/`** - Funções utilitárias

---

## 📝 Tutorial: Criando um Command CLI

### Como Criar um Novo Command

1. **Crie o arquivo do comando** em `app/Commands/`:

```javascript
// app/Commands/MyCustomCommand.js

export default {
    name: 'my-command',
    description: 'Descrição do que o comando faz',
    
    // Opcional: aliases para atalhos
    alias: 'mc',
    
    // Opcional: opções do comando
    options: [
        ['-f, --force', 'Força a execução'],
        ['-v, --verbose', 'Modo verboso']
    ],

    async handle(options) {
        try {
            console.log('Executando meu comando...');
            
            if (options.force) {
                console.log('Modo force ativado!');
            }
            
            console.log('Comando concluído com sucesso.');
        } catch (error) {
            console.error('Erro:', error.message);
            process.exit(1);
        }
    }
}
```

2. **Pronto!** O comando será carregado automaticamente pelo `loadCommands.js`.

### Como Executar um Command

**Na máquina local:**

```sh
# Execução básica
node _command.js my-command

# Com alias
node _command.js mc

# Com opções
node _command.js my-command --force --verbose
```

**Dentro do Docker (efêmero):**

```sh
docker compose run --rm nodeweb-container node _command.js my-command
```

**Dentro do Docker (persistente):**

```sh
docker compose exec nodeweb-container node _command.js my-command
```

### Exemplo: Command com Banco de Dados

```javascript
// app/Commands/MyDatabaseCommand.js

import postgres from '../../database/connections/postgres.js';

export default {
    name: 'db:info',
    description: 'Mostra informações do banco de dados',

    async handle() {
        try {
            console.log('Conectando ao banco...');
            
            // Executar query
            const result = await postgres.query('SELECT version()');
            console.log('Versão do PostgreSQL:', result.rows[0].version);
            
            // Contar usuários
            const users = await postgres.query('SELECT COUNT(*) as total FROM users');
            console.log('Total de usuários:', users.rows[0].total);
            
        } catch (error) {
            console.error('Erro:', error.message);
            process.exit(1);
        } finally {
            await postgres.close();
        }
    }
}
```

### Commands Disponíveis

| Comando             | Alias | Descrição                            |
|---------------------|-------|--------------------------------------|
| `migrate`           | -     | Executa migrations pendentes         |
| `migrate:rollback`  | -     | Desfaz o último batch de migrations  |
| `seed`              | -     | Popula o banco com dados iniciais    |
| `test`              | -     | Executa testes                       |

---

## 📋 Tutorial: Criando e Executando Testes

### Como Criar um Novo Teste

1. **Crie o arquivo de teste** em `tests/`:

```javascript
// tests/myFeature.test.js

import assert from 'node:assert'

function calculateDiscount(price, discountPercent) {
    return price * (1 - discountPercent / 100)
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export default {
    name: 'Feature Tests',
    
    async run() {
        const tests = [
            {
                name: 'calculateDiscount: 10% de desconto em R$ 100 deve ser R$ 90',
                fn: () => {
                    const result = calculateDiscount(100, 10)
                    assert.strictEqual(result, 90, 'Desconto incorreto')
                }
            },
            {
                name: 'validateEmail: email válido deve passar',
                fn: () => {
                    const result = validateEmail('user@example.com')
                    assert.strictEqual(result, true, 'Email deveria ser válido')
                }
            },
            {
                name: 'validateEmail: email inválido deve falhar',
                fn: () => {
                    const result = validateEmail('invalid-email')
                    assert.strictEqual(result, false, 'Email deveria ser inválido')
                }
            }
        ]

        let passed = 0
        let failed = 0

        for (const test of tests) {
            try {
                await test.fn()
                console.log(`✓ ${test.name}`)
                passed++
            } catch (error) {
                console.error(`✗ ${test.name}`)
                console.error(`  ${error.message}`)
                failed++
            }
        }

        console.log(`\nResultado: ${passed} passou, ${failed} falhou`)

        return failed === 0
    }
}
```

2. **Pronto!** O teste será automaticamente carregado e executado.

### Estrutura de um Teste

Cada arquivo de teste deve exportar um objeto padrão com:

```javascript
export default {
    name: 'Suite Name',
    
    async run() {
        const tests = [
            {
                name: 'Descrição do teste',
                fn: () => {
                    assert.strictEqual(resultado, esperado)
                }
            }
        ]

        let passed = 0, failed = 0
        for (const test of tests) {
            try {
                await test.fn()
                console.log(`✓ ${test.name}`)
                passed++
            } catch (error) {
                console.error(`✗ ${test.name}`)
                console.error(`  ${error.message}`)
                failed++
            }
        }

        return failed === 0
    }
}
```

### Usando Assert

O `assert` nativo do Node.js fornece várias funções úteis:

```javascript
import assert from 'node:assert'

// Igualdade estrita
assert.strictEqual(2 + 2, 4, 'Mensagem de erro')

// Igualdade profunda (objetos)
assert.deepStrictEqual({ a: 1 }, { a: 1 })

// Verdadeiro/Falso
assert.ok(true, 'Deveria ser verdadeiro')

// Falha um teste explicitamente
assert.fail('Este teste falhou')

// Verificar se é uma instância
assert(value instanceof MyClass)

// Throws: verificar se função lança erro
assert.throws(() => {
    throw new Error('Erro esperado')
})
```

### Como Executar Testes

**Na máquina local:**

```sh
node _command.js test
```

**Dentro do Docker (efêmero):**

```sh
docker compose run --rm nodecommand-container node _command.js test
```

### Exemplo de Saída

```
Executando 1 arquivo(s) de teste...

📋 Example Tests
──────────────────────────────────────────────────

✓ sum: 2 + 3 deve ser 5
✓ multiply: 4 * 5 deve ser 20
✓ isEven: 4 deve ser par
✓ isEven: 5 não deve ser par

Resultado: 4 passou, 0 falhou

==================================================
✓ 1 suite(s) passou
✗ 0 suite(s) falhou
==================================================
```
