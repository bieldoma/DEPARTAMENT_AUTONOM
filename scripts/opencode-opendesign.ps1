# Abre OpenCode asegurando que el daemon local de OpenDesign está en marcha.
# Uso: scripts\opencode-opendesign.cmd [argumentos para opencode]
# No cambia la configuración de MCP: solo garantiza que la app esté abierta.

$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$odApp = Join-Path $env:LOCALAPPDATA 'Programs\Open Design\Open Design.exe'

function Test-OpenDesignDaemon {
    # Devuelve el puerto del daemon que responde, o $null si no hay ninguno.
    # Esta versión de OpenDesign elige puertos efímeros, no solo el 7456.
    $ports = @(7456)
    $odPids = @(Get-Process -Name 'Open Design' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id)
    if ($odPids.Count -gt 0) {
        $listening = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
            Where-Object { $odPids -contains $_.OwningProcess })
        for ($i = 0; $i -lt $listening.Count; $i += 1) {
            $ports += $listening[$i].LocalPort
        }
    }
    $uniquePorts = @($ports | Sort-Object -Unique)
    for ($i = 0; $i -lt $uniquePorts.Count; $i += 1) {
        $port = $uniquePorts[$i]
        try {
            $response = Invoke-WebRequest -Uri ('http://127.0.0.1:' + $port + '/api/health') -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200 -and $response.Content -match '"ok":true') {
                return $port
            }
        } catch {
            # Puerto ajeno o sin health: se prueba el siguiente.
        }
    }
    return $null
}

$port = Test-OpenDesignDaemon
if ($null -ne $port) {
    Write-Host ('OpenDesign ya está en marcha (puerto ' + $port + ').')
} elseif (-not (Test-Path -LiteralPath $odApp)) {
    Write-Host 'Aviso: no se encontró la app de Open Design; se abre OpenCode igualmente.'
} else {
    Write-Host 'OpenDesign no está en marcha; abriendo la app en segundo plano...'
    # Start-Process sin -Wait: no bloquea la terminal que llama al script.
    Start-Process -FilePath $odApp -WindowStyle Minimized | Out-Null
    for ($i = 0; $i -lt 20; $i += 1) {
        Start-Sleep -Seconds 1
        $port = Test-OpenDesignDaemon
        if ($null -ne $port) {
            break
        }
    }
    if ($null -ne $port) {
        Write-Host ('OpenDesign en marcha (puerto ' + $port + ').')
    } else {
        Write-Host 'Aviso: OpenDesign no respondió tras 20 s; se abre OpenCode igualmente.'
    }
}

if ($null -eq (Get-Command od -ErrorAction SilentlyContinue)) {
    Write-Host 'Aviso: el comando od no está en PATH; el MCP OpenDesign puede no responder.'
}

if ($null -eq (Get-Command opencode -ErrorAction SilentlyContinue)) {
    Write-Host 'Error: no se encontró opencode en PATH.'
    exit 1
}

& opencode @args
exit $LASTEXITCODE
