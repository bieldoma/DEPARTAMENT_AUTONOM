# Abre OpenCode asegurando que el daemon local de OpenDesign está en marcha.
# Uso: scripts\opencode-opendesign.cmd [argumentos para opencode]
# No cambia la configuración de MCP: solo garantiza el daemon en el puerto 7456.

$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$odApp = Join-Path $env:LOCALAPPDATA 'Programs\Open Design\Open Design.exe'

function Test-OpenDesignDaemon {
    # El MCP apunta al puerto fijo 7456; solo ese garantiza que responda.
    try {
        $response = Invoke-WebRequest -Uri 'http://127.0.0.1:7456/api/health' -UseBasicParsing -TimeoutSec 2
        if ($response.StatusCode -eq 200 -and $response.Content -match '"ok":true') {
            return $true
        }
    } catch {
        # Daemon caído o puerto ocupado por otro proceso.
    }
    return $false
}

$odAvailable = $null -ne (Get-Command od -ErrorAction SilentlyContinue)
$running = Test-OpenDesignDaemon
if ($running) {
    Write-Host 'OpenDesign ya está en marcha (puerto 7456).'
} elseif (-not $odAvailable -and -not (Test-Path -LiteralPath $odApp)) {
    Write-Host 'Aviso: no hay shim od ni app de Open Design; se abre OpenCode igualmente.'
} elseif (-not $odAvailable) {
    Write-Host 'Aviso: no hay shim od en PATH; abriendo la app, pero el MCP puede no responder.'
    # La app elige un puerto efímero: el MCP fijo en 7456 no lo encontrará.
    Start-Process -FilePath $odApp -WindowStyle Minimized | Out-Null
    for ($i = 0; $i -lt 20; $i += 1) {
        Start-Sleep -Seconds 1
        if (Test-OpenDesignDaemon) { break }
    }
    if (-not (Test-OpenDesignDaemon)) {
        Write-Host 'Aviso: OpenDesign no respondió en 7456; se abre OpenCode igualmente.'
    }
} else {
    Write-Host 'OpenDesign no está en marcha; arrancando el daemon en el puerto 7456...'
    # Start-Process sin -Wait: no bloquea la terminal que llama al script.
    Start-Process -FilePath 'cmd' -ArgumentList @('/c', 'od', '--port', '7456', '--no-open') -WindowStyle Hidden | Out-Null
    for ($i = 0; $i -lt 20; $i += 1) {
        Start-Sleep -Seconds 1
        if (Test-OpenDesignDaemon) { break }
    }
    if (Test-OpenDesignDaemon) {
        Write-Host 'OpenDesign en marcha (puerto 7456).'
    } else {
        Write-Host 'Aviso: el daemon no respondió tras 20 s; se abre OpenCode igualmente.'
    }
}

if ($null -eq (Get-Command opencode -ErrorAction SilentlyContinue)) {
    Write-Host 'Error: no se encontró opencode en PATH.'
    exit 1
}

& opencode @args
exit $LASTEXITCODE
