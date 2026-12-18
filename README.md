# Braz Health

Aplicativo em português para acompanhar alimentação, medidas e treinos. Esta versão usa Supabase Auth e um registro criptografado por conta. O banco anterior permanece separado.

## Configuração

1. Crie um projeto Supabase dedicado. No SQL Editor execute schema.sql uma vez. Confira se RLS está habilitado em health_vaults.
2. Ative login por e-mail, confirmação de endereço e, antes de abrir inscrições externas, SMTP próprio para confirmações e recuperação.
3. No Vercel importe este repositório com preset Other. Use SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY (prefixo sb_publishable_). Esses valores serão públicos no navegador. Nunca use uma chave secreta, service_role ou senha de banco.
4. Após publicar, configure Authentication → URL Configuration no Supabase com a URL final em Site URL e a mesma URL com barra final em Redirect URLs. Autorize somente origens de confiança.
5. Teste cadastro, confirmação, recuperação, isolamento entre contas, edição concorrente e exclusão com dados fictícios antes de usar dados pessoais. Confira os limites e condições dos planos e as obrigações de privacidade antes da abertura pública.

## Segurança

A chave de desbloqueio pessoal é independente da senha de acesso e não pode ser recuperada. Guarde-a separadamente. A recuperação por e-mail restaura apenas o login. A exportação JSON não é criptografada. Não coloque cópias de registros no GitHub.

Para compilar, use Node 22 ou superior, npm ci e npm run build com as duas variáveis públicas definidas. O resultado fica em dist.
