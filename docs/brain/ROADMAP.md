# 🗺️ Roadmap & Backlog — HackerCraft

## Versão Atual: v1.2.0 (Novembro 2026)

### ✅ Entregas Concluídas (Sprint Labs & Desafios)
1. **Interactive Terminal v2:**
   - Adicionado buffer e navegação de histórico de comandos (`↑` / `↓`).
   - Adicionado autocompletar inteligente via tecla `Tab`.
   - Adicionadas ferramentas simuladas: `gobuster`, `curl`, `hashcat`/`john`, `msfconsole`, `whoami`, `id`, `uname -a`.
2. **Command Injection Multi-Stack Sandbox:**
   - Suporte simultâneo a 4 tecnologias de backend com código vulnerável exposto: **PHP** (`shell_exec`), **Node.js** (`child_process.exec`), **Python Flask** (`subprocess.check_output`) e **Bash CGI** (`eval`).
   - Terminal interativo de execução remota com bypass via `;`, `&&`, `||`, pipes e captura da flag em `/secret_flag.txt`.
3. **Engenharia Reversa Multi-Arquitetura (Polyglot Decompiler):**
   - Descompilador estilo Ghidra/IDA Pro cobrindo **x86_64** (Intel/AMD), **AArch64** (ARM64), **WebAssembly (WASM)** e **JVM / Smali Bytecode**.
   - Rotina interativa de quebra de licença com análise de opcodes ASCII comparativos.
4. **Criptoanálise & Quebra de Chaves (RSA Weak Keys & XOR):**
   - Laboratório interativo de fatoração RSA com parâmetros vulneráveis ($n = 3233, e = 17, p = 61, q = 53$).
   - Módulo auxiliar para quebra de cifra XOR byte a byte em hexadecimal.
5. **IDOR & SSRF em Nuvem:**
   - Injeção e manipulação de parâmetros em endpoints REST para escalação horizontal de privilégios (`id=1` SuperAdmin).
   - Simulação de exfiltração de metadados em nuvem AWS (`169.254.169.254`).
6. **Persistência Global de Progresso do Aluno (`ProgressProvider`):**
   - LocalStorage persistente gravando flags resolvidas, XP acumulado, subida dinâmica de nível e cálculo em tempo real na barra de navegação superior.

## Versão Atual: v1.3.0 (Dezembro 2026)

### ✅ Entregas Concluídas (Sprint UX, Novos Labs & Gamificação Conectada)
1. **Novos Sandboxes Práticos:**
   - **XSS Playground (`XssPlaygroundSandbox`):** Simulador de Reflected XSS, Bypass de WAF (`<img onerror>` / `<svg onload>`) e exfiltração de cookie de sessão.
   - **Stack & Buffer Overflow Visualizer (`StackOverflowVisualizer`):** Mapa interativo da stack x86_64 (`buffer[64]`, `saved RBP`, `RIP`) com redirecionamento para `secret_admin()`.
2. **Briefing Didático no `LabWorkspace` + Validação Server-Side:**
   - Abas *Missão*, *Teoria & Defesa* (Red + Blue Team) e *Cheatsheet* de payloads/comandos.
   - Rota `/api/validate-flag` para validação de flags no servidor.
3. **Perfil, Ranking Dinâmico & Filtros:**
   - Página `/perfil` com edição de handle, matriz de habilidades por categoria, badges e histórico de flags.
   - Leaderboard dinâmico em `/ranking` e filtros/busca em `/desafios` e `/trilhas`.
4. **Fórum Interativo, Menu Mobile & `Ctrl+K`:**
   - Criação de tópicos/scripts e upvotes persistidos em `localStorage`, filtros por categoria e busca.
   - Command Palette (`Ctrl+K`) e drawer responsivo no `Navbar`.
