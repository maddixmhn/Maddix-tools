# Runs the real assistant against a stand-in AI on this machine. Scripts run only on a CI machine.
BeforeAll {
    $env:MADDIX_HOME = Join-Path ([IO.Path]::GetTempPath()) ("maddix-" + [guid]::NewGuid())
    $env:MADDIX_GUARD_SECONDS = '14'
    $script:Fake = Start-Process python -ArgumentList "`"$PSScriptRoot/../helpers/fake-ai.py`"" -PassThru -WindowStyle Hidden
    foreach ($i in 1..50) { try { Invoke-RestMethod http://localhost:20128/models | Out-Null; break } catch { Start-Sleep -Milliseconds 200 } }
    . "$PSScriptRoot/../../windows/AI/Maddix-AI.ps1"
    function Start-Test([string]$Key = 'test-key-123') {
        $script:Ai = [pscustomobject]@{ Provider = 'router'; Url = 'http://localhost:20128/v1'; Model = 'm-one'; Key = (ConvertFrom-SecureString (ConvertTo-SecureString $Key -AsPlainText -Force)) }
        $script:Code = ''; New-Chat
    }
    $script:Said = New-Object Collections.Generic.List[string]
    Mock Write-Host { $script:Said.Add([string]$Object) }
}
AfterAll { Stop-Process -Id $script:Fake.Id -ErrorAction SilentlyContinue; Remove-Item -Recurse -Force $env:MADDIX_HOME -ErrorAction SilentlyContinue }

Describe 'Maddix-AI' {
    BeforeEach { $script:Said.Clear(); Start-Test }
    It 'asks before it writes a script' { Send-Chat 'hello'; $script:Said -join "`n" | Should -Match 'Which domain' }
    It 'keeps Persian intact both ways' { Send-Chat ([string][char]0x633 + [char]0x644); $script:Said -join '' | Should -Match ([string][char]0x633 + [char]0x644) }
    It 'shows the reason when the key is wrong' { Start-Test 'nope'; Send-Chat 'hello'; $script:Said -join "`n" | Should -Match 'bad key'; $script:Chat.Count | Should -Be 1 }
    It 'stores the key encrypted' { Save-Ai; Get-Content -Raw (Join-Path $env:MADDIX_HOME 'ai.json') | Should -Not -Match 'test-key-123' }
    It 'refuses plain http to another machine' { Test-SafeUrl 'http://example.com/v1' | Should -BeFalse; Test-SafeUrl 'http://localhost:20128/v1' | Should -BeTrue }
    It 'refuses to delete the system' { (Test-Code 'Remove-Item -Recurse -Force C:\').Level | Should -Contain 'stop'; @(Test-Code 'Remove-Item -Recurse C:\Temp\old').Level | Should -Not -Contain 'stop' }
    It 'knows the dangerous Active Directory commands' { (Test-Code 'Uninstall-ADDSDomainController').Level | Should -Contain 'erase'; (Test-Code 'Install-ADDSForest -DomainName a.b').Why | Should -Contain 'makes this server a domain controller' }
    It 'sends a broken script back' { Send-Chat 'ps-broken'; $script:Said -join "`n" | Should -Match 'has a mistake' }
    It 'does not run without a yes' { Send-Chat 'ps-file'; Mock Read-Host { 'no' }; Invoke-Approved; $script:Said | Should -Contain 'Not run' }
    It 'runs after a yes and masks secrets' -Skip:(-not $env:CI) {
        Send-Chat 'ps-file'; Mock Read-Host { if ($Prompt -like 'Send*') { 'y' } else { 'yes' } }; Invoke-Approved
        $script:Said -join "`n" | Should -Match 'Finished'
        $script:Chat[-2].content | Should -Match 'password=\(hidden\)'; $script:Chat[-2].content | Should -Not -Match 'hunter2secret'
    }
    It 'puts the firewall back when nobody confirms' -Skip:(-not $env:CI) {
        Send-Chat 'ps-wall'; Mock Read-Host { if ($Prompt -like 'Run it*') { 'yes' } else { 'no' } }; Invoke-Approved
        Get-NetFirewallRule -DisplayName 'maddix-test' -ErrorAction SilentlyContinue | Should -Not -BeNullOrEmpty
        Start-Sleep 22; Get-NetFirewallRule -DisplayName 'maddix-test' -ErrorAction SilentlyContinue | Should -BeNullOrEmpty
    }
}
