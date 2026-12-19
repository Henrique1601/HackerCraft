export interface Track {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  color: string;
  totalModules: number;
  totalXp: number;
  difficulty: "Iniciante" | "Intermediário" | "Avançado" | "Expert";
  icon: string;
  modules: Module[];
}

export interface Module {
  id: string;
  title: string;
  duration: string;
  xp: number;
  description: string;
  challenges: Challenge[];
}

export interface Challenge {
  id: string;
  slug: string;
  title: string;
  difficulty: "Fácil" | "Médio" | "Difícil" | "Insano";
  category: "Web" | "Scripting" | "Malware" | "Reversing" | "Network" | "Blue Team" | "Crypto";
  xp: number;
  description: string;
  objective: string;
  terminalInitialText?: string;
  initialCode?: string;
  language?: "python" | "bash" | "c" | "sql";
  hints: string[];
  theory?: string;
  cheatsheet?: string[];
  mitigation?: string;
  flag: string;
  interactiveType: "terminal" | "code_editor" | "web_vulnerability" | "command_injection" | "reverse_engineering" | "crypto" | "idor_ssrf" | "xss_playground" | "stack_visualizer";
}

export const TRACKS: Track[] = [
  {
    id: "fundamentos-redes",
    slug: "fundamentos-redes",
    title: "01. Redes Ofensivas & Reconhecimento",
    subtitle: "Mapeamento e análise furtiva de alvos",
    description: "Domine a base da internet como um invasor. Aprenda arquitetura TCP/IP, varredura com Nmap, análise de pacotes com Scapy e identificação de superfícies de ataque.",
    badge: "RECON SPECIALIST",
    color: "from-emerald-500 to-cyan-500",
    totalModules: 4,
    totalXp: 1200,
    difficulty: "Iniciante",
    icon: "Network",
    modules: [
      {
        id: "mod-nmap",
        title: "Varredura e Mapeamento de Portas com Nmap",
        duration: "45 min",
        xp: 300,
        description: "Aprenda a detectar portas abertas, versões de serviços e firewalls usando varreduras SYN furtivas.",
        challenges: [
          {
            id: "chal-nmap-recon",
            slug: "nmap-stealth-scan",
            title: "Descoberta de Serviços Ocultos (Port Scan)",
            difficulty: "Fácil",
            category: "Network",
            xp: 150,
            description: "Um servidor interno está rodando um serviço de controle de acesso não documentado em uma porta alta.",
            objective: "Execute um port scan no alvo '10.10.13.37' para descobrir a porta vulnerável e ler a flag do banner do serviço.",
            terminalInitialText: "hacker@kali:~$ # Digite 'help' para ver os comandos disponíveis\nhacker@kali:~$ ",
            interactiveType: "terminal",
            theory: "O reconhecimento de portas (Port Scanning) é a fase 1 de qualquer pentest. Com o Nmap, identificamos serviços expostos, versões de daemons e possíveis vetores de entrada antes de lançar qualquer exploit.",
            cheatsheet: [
              "nmap -sS -p- 10.10.13.37  # Varredura SYN furtiva em todas as 65535 portas",
              "nmap -sV -sC -p 8888 10.10.13.37  # Detecção de versão e scripts NSE padrão",
              "nc 10.10.13.37 8888  # Banner grabbing manual via Netcat"
            ],
            mitigation: "Feche portas não utilizadas no firewall (ufw/iptables), segmente serviços internos em VLANs privadas e desative banners detalhados de versão.",
            hints: [
              "Tente usar 'nmap 10.10.13.37' ou use 'scan 10.10.13.37'.",
              "Após encontrar a porta aberta (ex: 8888), use 'nc 10.10.13.37 <porta>' para ler o banner."
            ],
            flag: "FLAG{nmap_stealth_recon_mastered_2026}"
          }
        ]
      }
    ]
  },
  {
    id: "web-pentest",
    slug: "web-pentest",
    title: "02. Web Pentesting & OWASP Top 10",
    subtitle: "Infiltração em aplicações modernas",
    description: "Explore as maiores falhas da web na prática: SQL Injection, Cross-Site Scripting (XSS), Quebra de Autenticação, SSRF, IDOR e execução remota de código.",
    badge: "WEB BREAKER",
    color: "from-cyan-500 to-blue-500",
    totalModules: 6,
    totalXp: 2800,
    difficulty: "Intermediário",
    icon: "Globe",
    modules: [
      {
        id: "mod-sqli",
        title: "Bypass de Autenticação via SQL Injection",
        duration: "60 min",
        xp: 400,
        description: "Compreenda como consultas dinâmicas não sanitizadas permitem que invasores façam bypass de login sem senha.",
        challenges: [
          {
            id: "chal-sqli-bypass",
            slug: "sqli-login-bypass",
            title: "Quebra de Login Administrativo com SQLi",
            difficulty: "Médio",
            category: "Web",
            xp: 200,
            description: "O portal de login vulnerável utiliza concatenação direta de strings na query SQL.",
            objective: "Injete um payload clássico de SQL injection no formulário para autenticar como admin e extrair a flag.",
            interactiveType: "web_vulnerability",
            hints: [
              "O código no backend executa: SELECT * FROM users WHERE username = 'USER' AND password = 'PASS'",
              "Se o username fechar a aspa e adicionar uma condição sempre verdadeira com comentário (ex: admin' OR '1'='1' --), a senha será ignorada!"
            ],
            flag: "FLAG{sqli_auth_bypass_admin_pwned}"
          }
        ]
      },
      {
        id: "mod-cmd-injection",
        title: "Remote Code Execution (RCE) via Command Injection Multi-Stack",
        duration: "55 min",
        xp: 450,
        description: "Explore injeção de comandos de sistema operacional em diferentes linguagens e backends: PHP (shell_exec), Node.js (exec), Python (subprocess) e Bash (eval).",
        challenges: [
          {
            id: "chal-cmd-injection",
            slug: "command-injection-multistack",
            title: "RCE Polyglot: Evasão e Encadeamento de Comandos",
            difficulty: "Médio",
            category: "Web",
            xp: 250,
            description: "A aplicação web disponibiliza um utilitário de teste de conectividade (ping) vulnerável em múltiplas stacks de backend.",
            objective: "Utilize operadores de concatenação de comando (; ou &&) para listar os arquivos e ler /etc/passwd ou /secret_flag.txt.",
            interactiveType: "command_injection",
            hints: [
              "Tente injetar '8.8.8.8; cat /etc/passwd' ou '127.0.0.1 && whoami'.",
              "Alterne entre as abas PHP, Node.js, Python e Bash para observar como cada runtime se comporta."
            ],
            flag: "FLAG{rce_polyglot_command_injection_pwned_2026}"
          }
        ]
      },
      {
        id: "mod-idor-ssrf",
        title: "Controle de Acesso Quebrado & SSRF em Nuvem",
        duration: "50 min",
        xp: 450,
        description: "Explore falhas de autorização de objetos em APIs REST (IDOR) e requisições forjadas do lado do servidor (SSRF) para exfiltrar credenciais de instâncias na nuvem.",
        challenges: [
          {
            id: "chal-idor-ssrf",
            slug: "idor-broken-object-auth",
            title: "Escalação Horizontal (IDOR) & Metadados Cloud (SSRF)",
            difficulty: "Médio",
            category: "Web",
            xp: 250,
            description: "Descubra como parâmetros manipuláveis expõem contas administrativas e como webhooks internos acessam o IP 169.254.169.254.",
            objective: "Altere o ID do usuário para '1' na aba IDOR ou consulte os metadados de credencial AWS na aba SSRF para resgatar a flag.",
            interactiveType: "idor_ssrf",
            hints: [
              "No laboratório IDOR, teste IDs sequenciais como 1 (geralmente reservado ao SuperAdmin).",
              "No laboratório SSRF, a URL interna da AWS IAM metadata reside em http://169.254.169.254/latest/meta-data/iam/security-credentials/"
            ],
            flag: "FLAG{idor_privilege_escalation_and_metadata_ssrf_pwned}"
          }
        ]
      },
      {
        id: "mod-xss-dom",
        title: "Cross-Site Scripting (XSS) & WAF Bypass",
        duration: "50 min",
        xp: 450,
        description: "Injete payloads JavaScript em páginas que refletem entrada do usuário sem encoding, contorne filtros WAF simples e exfiltre cookies de sessão.",
        challenges: [
          {
            id: "chal-xss-dom",
            slug: "xss-reflected-waf-bypass",
            title: "XSS Reflected & Bypass de Filtro para Roubo de Cookie",
            difficulty: "Médio",
            category: "Web",
            xp: 250,
            description: "O mecanismo de busca interno reflete o termo pesquisado direto no HTML e usa uma blacklist ingênua contra <script> no Nível 2.",
            objective: "Execute JavaScript no contexto da vítima para ler document.cookie (tente tanto no modo Reflected quanto no WAF Bypass).",
            interactiveType: "xss_playground",
            theory: "XSS ocorre quando dados não confiáveis entram no DOM sem sanitização ou HTML encoding. Isso permite que o atacante execute scripts no navegador da vítima, roube tokens sem HttpOnly e realize ações autenticadas.",
            cheatsheet: [
              "<script>alert(document.cookie)</script>",
              "<img src=x onerror=\"alert(document.cookie)\">",
              "<svg onload=\"alert(document.cookie)\">"
            ],
            mitigation: "Use auto-escaping do framework (React/Next escapam JSX por padrão), aplique Content-Security-Policy (CSP) e marque cookies de sessão com HttpOnly + Secure + SameSite.",
            hints: [
              "No modo Reflected, <script>alert(document.cookie)</script> funciona diretamente.",
              "No modo WAF Bypass, a tag <script> é bloqueada: use event handlers como <img src=x onerror=\"alert(document.cookie)\">."
            ],
            flag: "FLAG{xss_dom_cookie_exfiltrated_2026}"
          }
        ]
      }
    ]
  },
  {
    id: "scripting-ofensivo",
    slug: "scripting-ofensivo",
    title: "03. Automação Ofensiva em Python",
    subtitle: "Crie suas próprias armas digitais",
    description: "Pare de ser apenas um 'script kiddie'. Crie seus próprios scanners multithread, ferramentas de brute-force de credenciais, spiders e listeners de shell.",
    badge: "EXPLOIT DEV",
    color: "from-amber-500 to-orange-500",
    totalModules: 5,
    totalXp: 2100,
    difficulty: "Intermediário",
    icon: "Terminal",
    modules: [
      {
        id: "mod-py-brute",
        title: "Brute-Forcer Multithread de SSH & FTP",
        duration: "50 min",
        xp: 350,
        description: "Construa um script rápido de quebra de senhas utilizando a biblioteca paramiko/socket do Python.",
        challenges: [
          {
            id: "chal-py-brute",
            slug: "python-brute-forcer",
            title: "Desenvolva um Script de Password Cracking",
            difficulty: "Médio",
            category: "Scripting",
            xp: 250,
            language: "python",
            initialCode: `# HackerCraft Python Exploit Sandbox
import socket

def test_password(target_ip, port, username, password):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(2)
    try:
        s.connect((target_ip, port))
        # Complete a lógica para enviar as credenciais e validar se login teve sucesso
        # Dica: leia a resposta do servidor com s.recv(1024)
        return False
    except Exception as e:
        return False
    finally:
        s.close()
`,
            description: "Um alvo possui autenticação básica em texto claro. Crie o loop de verificação para encontrar a senha correta.",
            objective: "Complete o script para iterar na wordlist e capturar a flag de acesso.",
            interactiveType: "code_editor",
            hints: [
              "Envie o comando no formato 'USER nome\\r\\nPASS senha\\r\\n'.",
              "Verifique se o retorno contém '230 Login successful' ou similar."
            ],
            flag: "FLAG{python_custom_socket_bruter_crafted}"
          }
        ]
      }
    ]
  },
  {
    id: "malware-dev",
    slug: "malware-dev",
    title: "04. Malware Dev & AV Evasion (Ético)",
    subtitle: "Engenharia de ameaças e evasão defensiva",
    description: "Estude o funcionamento interno de malwares: injeção de processos (Process Hollowing, DLL Injection), criptografia de payloads, ofuscação de strings e técnicas de bypass de EDR.",
    badge: "MALWARE ARCHITECT",
    color: "from-rose-500 to-red-600",
    totalModules: 5,
    totalXp: 3000,
    difficulty: "Avançado",
    icon: "ShieldAlert",
    modules: [
      {
        id: "mod-process-injection",
        title: "Injeção de Shellcode em Processos Remotos",
        duration: "75 min",
        xp: 500,
        description: "Aprenda como payloads são alocados diretamente na memória de processos legítimos (como svchost ou explorer) sem tocar o disco.",
        challenges: [
          {
            id: "chal-shellcode-loader",
            slug: "in-memory-payload-loader",
            title: "Loader em C: Alocação de Memória Virtual",
            difficulty: "Difícil",
            category: "Malware",
            xp: 350,
            language: "c",
            initialCode: `// HackerCraft Memory Payload Injection Lab
#include <windows.h>
#include <stdio.h>

unsigned char payload[] = "\\x90\\x90\\xcc"; // NOP NOP INT3 (PoC)

int main() {
    // 1. Alocar memória executável usando VirtualAlloc
    // LPVOID mem = VirtualAlloc(NULL, sizeof(payload), MEM_COMMIT | MEM_RESERVE, PAGE_EXECUTE_READWRITE);
    // 2. Copiar payload com RtlMoveMemory
    // 3. Executar criando Thread ou ponteiro de função
    return 0;
}
`,
            description: "Analise a técnica de carregamento em memória para entender como malwares evitam assinaturas estáticas de antivírus baseados em hash de arquivo.",
            objective: "Identifique a API do Windows necessária para alterar a proteção de memória para PAGE_EXECUTE_READ e executar o payload.",
            interactiveType: "code_editor",
            hints: [
              "A API clássica para alocar é VirtualAlloc.",
              "Para alterar a proteção após a escrita utilize VirtualProtect para evitar chamar atenção com PAGE_EXECUTE_READWRITE direto."
            ],
            flag: "FLAG{in_memory_evasion_virtual_protect_bypass}"
          }
        ]
      }
    ]
  },
  {
    id: "reversing-binarios",
    slug: "reversing-binarios",
    title: "05. Engenharia Reversa & Binários (Pwn)",
    subtitle: "Dissecando arquivos binários e exploração de memória",
    description: "Compreenda código em Assembly x86/x64, ARM64, WebAssembly e Bytecode JVM/Android. Use descompiladores como Ghidra e explore rotinas de validação de licença.",
    badge: "BINARY REVERSER",
    color: "from-purple-500 to-indigo-600",
    totalModules: 5,
    totalXp: 3600,
    difficulty: "Expert",
    icon: "Cpu",
    modules: [
      {
        id: "mod-buffer-overflow",
        title: "Exploração de Stack Overflow Clássico",
        duration: "90 min",
        xp: 600,
        description: "Subscreva o ponteiro de retorno (EIP/RIP) na pilha de execução para redirecionar o fluxo do programa para uma função oculta.",
        challenges: [
          {
            id: "chal-bof-pwn",
            slug: "stack-buffer-overflow",
            title: "Sobrescrevendo o Instruction Pointer (RIP)",
            difficulty: "Difícil",
            category: "Reversing",
            xp: 400,
            description: "Um binário compila uma função vulnerável 'gets()' sem checagem de tamanho no buffer de 64 bytes.",
            objective: "Calcule o offset exato de preenchimento até o registro RIP para pular direto para a função secret_admin().",
            terminalInitialText: "hacker@kali:~$ ./vuln_server\n[+] Buffer alocado em: 0x7fffffffe000 (Tamanho: 64 bytes)\n[?] Digite seu payload:\n",
            interactiveType: "stack_visualizer",
            theory: "Na arquitetura x86_64, variáveis locais (como char buffer[64]) ficam na Stack logo abaixo do RBP salvo e do endereço de retorno (RIP). Funções inseguras como gets() ou strcpy() não verificam limites, permitindo sobrescrever o RIP e sequestrar o fluxo de execução.",
            cheatsheet: [
              "python3 -c 'print(\"A\"*72 + \"\\x96\\x11\\x40\\x00\\x00\\x00\\x00\\x00\")'",
              "64 bytes (buffer) + 8 bytes (saved RBP) = 72 bytes até o RIP",
              "objdump -d ./vuln_server | grep secret_admin"
            ],
            mitigation: "Substitua gets()/strcpy() por fgets()/strncpy(), ative Stack Canaries (-fstack-protector-strong), NX/DEP e ASLR/PIE no compilador.",
            hints: [
              "Gere um padrão cíclico com 'msf-pattern_create -l 100'.",
              "Descubra em qual caractere o RIP foi sobrescrito (normalmente 72 bytes em arquiteturas 64-bit com RBP alinhado)."
            ],
            flag: "FLAG{rip_overwritten_jump_to_secret_admin_pwned}"
          }
        ]
      },
      {
        id: "mod-polyglot-reversing",
        title: "Engenharia Reversa Multi-Arquitetura (x86_64, ARM64, WASM e JVM)",
        duration: "70 min",
        xp: 500,
        description: "Analise a mesma lógica de validação de licença descompilada em 4 tecnologias diferentes: Assembly x86_64 Intel, AArch64 ARM (Apple Silicon/Android), WebAssembly WAT e Smali/Bytecode JVM.",
        challenges: [
          {
            id: "chal-polyglot-reversing",
            slug: "polyglot-reverse-engineering",
            title: "Quebra de Licença Multi-Arquitetura (x64 / ARM / WASM / JVM)",
            difficulty: "Difícil",
            category: "Reversing",
            xp: 350,
            description: "Um software de proteção proprietário foi compilado para múltiplos alvos de arquitetura. Examine os opcodes de cada uma para deduzir a senha de validação.",
            objective: "Identifique os caracteres ASCII comparados nas instruções cmp / bipush / i32.const e submeta a chave para liberar a flag.",
            interactiveType: "reverse_engineering",
            hints: [
              "Observe os valores hexadecimais: 0x48 = 'H', 0x34 = '4', 0x43 = 'C', 0x4B = 'K'.",
              "A chave possui 4 caracteres. Teste-a no descompilador interativo!"
            ],
            flag: "FLAG{rev_polyglot_arm_wasm_x64_master_2026}"
          }
        ]
      }
    ]
  },
  {
    id: "criptografia-ctf",
    slug: "criptografia-ctf",
    title: "06. Criptoanálise & Quebra de Chaves",
    subtitle: "Ataques a cifras modernas e clássicas",
    description: "Compreenda como chaves mal geradas destroem a confidencialidade: fatoração RSA com Wiener/Fermat, quebra de XOR de chave repetida e análise de entropia.",
    badge: "CRYPTO CRACKER",
    color: "from-amber-500 to-yellow-600",
    totalModules: 4,
    totalXp: 2200,
    difficulty: "Avançado",
    icon: "KeyRound",
    modules: [
      {
        id: "mod-rsa-weak-keys",
        title: "Fatoração de Chave Pública RSA Fraca",
        duration: "50 min",
        xp: 400,
        description: "Entenda o cálculo de chaves privadas RSA (p, q, phi, d) e descubra como recuperar o expoente d quando o módulo n é fatorável.",
        challenges: [
          {
            id: "chal-rsa-crack",
            slug: "rsa-weak-keys-factorization",
            title: "Ataque à Chave RSA com Módulo Reduzido",
            difficulty: "Médio",
            category: "Crypto",
            xp: 300,
            description: "Um serviço bancário legado utilizou um par de chaves RSA com parâmetros pequenos de módulo n = 3233.",
            objective: "Fatore n em dois primos p e q, calcule o expoente privado d e obtenha a flag descriptografada.",
            interactiveType: "crypto",
            hints: [
              "3233 é o produto de dois primos próximos a 50 e 60.",
              "Teste 61 e 53: 61 * 53 = 3233!"
            ],
            flag: "FLAG{rsa_wiener_attack_small_private_exponent_cracked}"
          }
        ]
      }
    ]
  },
  {
    id: "blue-team-forense",
    slug: "blue-team-forense",
    title: "07. Blue Team, SOC & Análise Forense",
    subtitle: "Caça a ameaças, regras YARA e remoção de vírus",
    description: "O verdadeiro hacker também sabe defender e caçar invasores. Aprenda a escrever regras YARA para detectar vírus, analisar dumps de memória e erradicar persistências.",
    badge: "SOC HUNTER",
    color: "from-blue-600 to-teal-500",
    totalModules: 4,
    totalXp: 2000,
    difficulty: "Intermediário",
    icon: "Search",
    modules: [
      {
        id: "mod-yara",
        title: "Detecção de Ameaças com Regras YARA",
        duration: "45 min",
        xp: 350,
        description: "Construa assinaturas baseadas em padrões de strings, hashes e sequências de bytes hexadecimais para classificar malwares.",
        challenges: [
          {
            id: "chal-yara-rule",
            slug: "crafting-yara-rule",
            title: "Crie uma Regra YARA contra Trojan de Acesso Remoto",
            difficulty: "Médio",
            category: "Blue Team",
            xp: 250,
            language: "bash",
            initialCode: `rule Detect_Rat_Sample {
    meta:
        author = "HackerCraft Blue Team"
        description = "Detecta payload ofuscado de RAT"
    strings:
        // Identifique as strings características do malware
        $str1 = "evil_c2_server"
        $str2 = "powershell -enc"
    condition:
        // Complete a condição para disparar alerta
        any of them
}
`,
            description: "Analise as amostras de binários infectados e termine de parametrizar a regra YARA para isolar a ameaça.",
            objective: "Escreva a regra e execute a validação no diretório /malware_samples.",
            interactiveType: "code_editor",
            hints: [
              "Verifique se as strings contêm modificadores como 'ascii' ou 'wide'.",
              "Use 'uint16(0) == 0x5A4D' para garantir que se trata de um executável PE do Windows."
            ],
            flag: "FLAG{yara_threat_hunter_rule_deployed}"
          }
        ]
      }
    ]
  }
];
