# Публикация на GitHub

## 1. Создайте репозиторий

Откройте https://github.com/new:
- **Name:** `realty-automation`
- **Visibility:** Public
- **Не** добавляйте README, .gitignore, License — уже есть в проекте

## 2. Пуш в терминале

Откройте терминал в папке проекта и выполните:

```powershell
cd C:\Users\Алексей\Documents\VIBE\automations_bots\realty-automation

git add .
git commit -m "Initial commit: Realty Automation"
git branch -M main
git remote add origin https://github.com/q6066697/realty-automation.git
git push -u origin main
```

> Если `git remote add` выдаст ошибку (remote уже есть), замените:  
> `git remote set-url origin https://github.com/q6066697/realty-automation.git`

## 3. При первом пуше

GitHub может запросить авторизацию. Варианты:
- **HTTPS:** логин + Personal Access Token вместо пароля
- **SSH:** `git remote set-url origin git@github.com:q6066697/realty-automation.git`
