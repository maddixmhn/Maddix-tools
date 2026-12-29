# Run with powershell.exe or pwsh -NoProfile -File tests/suite.windows.ps1
$ErrorActionPreference = 'Stop'
$dir = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
[IO.Directory]::CreateDirectory($dir) | Out-Null
$scriptFile = Join-Path $dir 'check.ps1'
try {
    $source = [IO.File]::ReadAllText((Join-Path $PSScriptRoot '../suite/maddix.ps1'))
    # Replace registry roots even if a mock is accidentally removed.
    $source = $source.Replace('HKLM:', 'MockOnly:').Replace('exit 0','return').Replace('exit 1','return')
    [IO.File]::WriteAllText($scriptFile,$source,[Text.UTF8Encoding]::new($true))
    $data = @{}
    $rules = @{}
    function Read-Host { $answer }
    function Test-Path { $true }
    function Get-Item {
        $obj = [pscustomobject]@{}
        $obj | Add-Member ScriptMethod GetValue { param($name,$default)
            if ($data.ContainsKey($name)) { return $data[$name] }
            return $default
        }
        $obj
    }
    function New-ItemProperty($path,$name,$PropertyType,$Value,[switch]$Force) { $data[$name]=$Value }
    function Remove-ItemProperty($path,$name) { $data.Remove($name) }
    function Get-ItemProperty { @{PortNumber=3389} }
    function Get-Command { return $null }
    function Get-NetTCPConnection { @() }
    function New-NetFirewallRule($Name,$DisplayName,$Direction,$Protocol,$LocalPort,$Action) { $rules[$Name]=$Action }
    function Remove-NetFirewallRule($Name) { $rules.Remove($Name) }
    $answer='no'
    & $scriptFile harden
    $answer='yes'
    & $scriptFile '--dry-run' harden
    if ($data.Count) { throw 'Preview or refusal wrote state' }
    foreach ($before in @($null,91)) {
        if ($null -ne $before) { $data.NoDriveTypeAutoRun=$before }
        & $scriptFile harden
        if ($data.NoDriveTypeAutoRun -ne 255) { throw 'Policy missing' }
        & $scriptFile undo
        if ($data.NoDriveTypeAutoRun -ne $before -or $data.History) { throw 'Undo failed' }
    }
    foreach ($verb in 'open','close') {
        & $scriptFile firewall $verb 8080
        if ($rules.Count -ne 1) { throw 'Rule missing' }
        & $scriptFile undo
        if ($rules.Count) { throw 'Rule remains' }
    }
    $rejected=$false
    try { & $scriptFile firewall open 65536 } catch { $rejected=$true }
    if (!$rejected) { throw 'Invalid port accepted' }
} finally {
    [IO.File]::Delete($scriptFile)
    [IO.Directory]::Delete($dir)
}
