# Atualizações automáticas (EAS Update)

O app busca atualizações do código JavaScript ao abrir, baixa em segundo plano e aplica na abertura seguinte.
Só mudanças nativas (biblioteca nativa nova, permissões, ícone, versão do Expo) exigem um APK novo.

## Configuração (uma vez)

```bash
npx eas-cli@latest login
npx eas-cli@latest init                # cria o projeto e mostra o ID
npx eas-cli@latest update:configure    # grava updates.url e extra.eas.projectId no app.json
```

Depois gere um APK novo (que já nasce com as atualizações ligadas):

```bash
npx eas-cli@latest build -p android --profile preview
```

## Publicar uma atualização

```bash
npm run update -- "o que mudou"        # = eas update --channel preview --message "..."
```

O canal `preview` é o do APK de teste; `production` fica para a versão da loja.

## Regra importante: runtimeVersion

`runtimeVersion` usa a política `appVersion`: uma atualização só chega a APKs com o **mesmo `version`** do `app.json`.
Ao mudar algo nativo, aumente `version` (e `android.versionCode`) e gere um APK novo; assim, atualizações novas
nunca chegam a um APK que não as entenderia.
