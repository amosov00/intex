import { execa } from 'execa'

const files = process.argv
  .slice(2)
  .filter((f) => f.endsWith('.js') || f.endsWith('.ts') || f.endsWith('.vue'))

if (!files.length) process.exit(0)

let hadError = false

for (const file of files) {
  try {
    // eslint читает файл сам, но формат и тип берёт из --stdin-filename
    // поэтому подаём пустой stdin и просто указываем путь как имя файла.
    await execa(
      'eslint',
      ['--config', './eslint.config.mjs', '--fix', '--stdin', '--stdin-filename', file],
      { stdio: 'inherit' },
    )
  } catch {
    hadError = true
  }
}

process.exit(hadError ? 1 : 0)
