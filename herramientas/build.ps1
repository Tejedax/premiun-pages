<#
  build.ps1 — Regenera los archivos optimizados del sitio (Etapa 11).

  Qué hace:
    1. Subconjunto de las 2 fuentes con los caracteres que usa el sitio
       (Inter: de 47 KB a ~20 KB; Sora: de 15 KB a ~9 KB).
    2. Minifica y une los 4 CSS en css/estilos.min.css (una petición).
    3. Empaqueta y minifica los módulos JS en js/app.min.js (una petición).

  Requisitos (solo para reconstruir; el sitio publicado NO los necesita):
    - Python 3 con fonttools:  python -m pip install fonttools brotli
    - Node.js (npx incluye esbuild; no se instala nada en el proyecto)

  Uso:
    powershell -ExecutionPolicy Bypass -File herramientas\build.ps1

  IMPORTANTE: los archivos fuentes (css/*.css, js/*.js) siguen siendo la
  referencia editable. Si los cambias, vuelve a ejecutar este script o el
  sitio seguirá mostrando la versión anterior minificada.
#>

$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$fuentes = Join-Path $raiz 'assets\fonts'
$originales = Join-Path $raiz 'herramientas\fuentes-originales'

Write-Host '1/3  Subconjunto de fuentes...' -ForegroundColor Cyan
# Caracteres usados en el sitio + margen de seguridad (Latin-1 y signos)
$texto = (Get-ChildItem $raiz -Recurse -Include *.html,*.js,*.css |
          Where-Object { $_.FullName -notlike "*\herramientas\*" } |
          ForEach-Object { Get-Content $_.FullName -Raw }) -join "`n"
$baseChars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ' +
             ' .,;:!?¡¿''"«»()[]{}<>-–—/\|@#$%&*+=_~^`©®™°ºª·…€£→←↑↓•áéíóúüñÁÉÍÓÚÜÑçÇàèìòùâêîôûäëïö'
$conjunto = [System.Collections.Generic.SortedSet[int]]::new()
foreach ($c in ($texto + $baseChars).ToCharArray()) { if ([int]$c -ge 32) { [void]$conjunto.Add([int]$c) } }
$unicodes = ($conjunto | ForEach-Object { 'U+{0:X4}' -f $_ }) -join ','

python -m fontTools.varLib.instancer "$originales\inter-variable.woff2" wght=400:700 --output="$env:TEMP\inter-rec.woff2" | Out-Null
python -m fontTools.subset "$env:TEMP\inter-rec.woff2" "--unicodes=$unicodes" --flavor=woff2 `
  --layout-features='kern,liga,calt,ccmp,mark,mkmk' --output-file="$fuentes\inter-variable.woff2" 2>$null
if ($LASTEXITCODE -ne 0) { throw 'Falló el subconjunto de Inter.' }
python -m fontTools.subset "$originales\sora-700.woff2" "--unicodes=$unicodes" --flavor=woff2 `
  --layout-features='kern,liga,calt,ccmp' --output-file="$fuentes\sora-700.woff2" 2>$null
if ($LASTEXITCODE -ne 0) { throw 'Falló el subconjunto de Sora.' }

Write-Host '2/3  CSS minificado...' -ForegroundColor Cyan
npx --offline --yes esbuild@0.24 "$raiz\herramientas\estilos.entrada.css" --bundle --minify "--external:*.woff2" `
  --outfile="$raiz\css\estilos.min.css" --log-level=warning
if ($LASTEXITCODE -ne 0) { throw 'Falló la minificación del CSS.' }

Write-Host '3/3  JS empaquetado...' -ForegroundColor Cyan
npx --offline --yes esbuild@0.24 "$raiz\js\main.js" --bundle --minify --format=iife --target=es2020 `
  --outfile="$raiz\js\app.min.js" --log-level=warning
if ($LASTEXITCODE -ne 0) { throw 'Falló el empaquetado del JS.' }

Get-ChildItem "$fuentes\*.woff2", "$raiz\css\estilos.min.css", "$raiz\js\app.min.js" |
  Select-Object Name, @{n='KB'; e={[math]::Round($_.Length / 1KB, 1)}} | Format-Table -AutoSize
Write-Host 'Listo.' -ForegroundColor Green
exit 0
