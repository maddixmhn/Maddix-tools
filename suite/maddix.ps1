# Windows PowerShell 5.1 and PowerShell 7
$ErrorActionPreference = 'Stop'
$items = @($args)
$fa = $items[0] -eq '--fa'
if ($fa) { $items = @($items | Select-Object -Skip 1) }
$dry = $items[0] -eq '--dry-run'
if ($dry) { $items = @($items | Select-Object -Skip 1) }
function Text($en,$local) { if ($fa) { $local } else { $en } }
function Invalid { throw (Text 'Check arguments and saved state.' 'ورودی و وضعیت ذخیره‌شده را بررسی کنید.') }
function Confirm-Step {
    if ($dry) { exit 0 }
    if ((Read-Host (Text 'Apply? Type yes' 'اعمال شود؟ بله بنویسید')) -notin 'yes','بله') { exit 1 }
}
function Probe($label,$block) {
    $label
    try { & $block | Out-String -Width 220 }
    catch { Text 'Unknown. Check tool or access.' 'نامشخص. ابزار یا دسترسی را بررسی کنید.' }
}
$rdp = 'HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server'
$policy = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer'
$keyName = 'NoDriveTypeAutoRun'
$store = 'HKLM:\SOFTWARE\MaddixSuite'
function Look {
    Probe (Text System سیستم) { Get-CimInstance Win32_OperatingSystem | Select-Object Caption,Version,OSArchitecture }
    Probe (Text 'Updates (cached)' 'به‌روزرسانی‌ها (حافظهٔ محلی)') {
        $search = (New-Object -ComObject Microsoft.Update.Session).CreateUpdateSearcher()
        $search.Online = $false
        $search.Search('IsInstalled=0 and IsHidden=0').Updates | Select-Object Title
    }
    Probe (Text Listeners 'پورت‌ها و برنامه‌ها') {
        foreach ($endpoint in @((Get-NetTCPConnection -State Listen)) + @(Get-NetUDPEndpoint)) {
            $endpoint | Select-Object LocalAddress,LocalPort,OwningProcess,@{n='Program';e={(Get-Process -Id $_.OwningProcess).ProcessName}}
        }
    }
    Probe (Text Firewall 'دیوارهٔ آتش') {
        $profiles = Get-NetFirewallProfile -PolicyStore ActiveStore
        $profiles | Select-Object Name,Enabled,DefaultInboundAction
        if ($profiles | Where-Object { $_.Enabled -ne 'True' }) {
            Text 'Weak: some networks lack firewall protection.' 'ضعیف است. برخی شبکه‌ها محافظت نمی‌شوند.'
        } else { Text 'Good: firewall active on all profiles.' 'خوب است. دیواره در همهٔ نمایه‌ها فعال است.' }
    }
    Probe (Text Disks دیسک‌ها) { Get-Volume | Select-Object DriveLetter,Size,SizeRemaining,HealthStatus }
    Probe (Text Administrators مدیران) { Get-LocalGroupMember -SID S-1-5-32-544 | Select-Object Name }
    Probe SSH { & sshd.exe -T 2>$null | Select-String '^(port|permitrootlogin|passwordauthentication|loglevel) '; if ($LASTEXITCODE) { Invalid } }
    Probe RDP { Get-ItemProperty $rdp | Select-Object fDenyTSConnections; Get-ItemProperty "$rdp\WinStations\RDP-Tcp" | Select-Object PortNumber,UserAuthentication }
    Probe (Text 'Failed sign-ins' 'ورودهای ناموفق') { Get-WinEvent -FilterHashtable @{LogName='Security';Id=4625} -MaxEvents 10 | Select-Object TimeCreated,Id }
}
while (!$items.Count) {
    'ARX / Maddix Suite   [fa فارسی]'
    Text '1 Look   2 Update   3 Harden   4 Firewall   5 Undo' '۱ بررسی   ۲ به‌روزرسانی   ۳ ایمن‌سازی   ۴ دیوارهٔ آتش   ۵ بازگردانی'
    $choice = Read-Host
    if ($choice -eq 'fa') { $fa = $true; continue }
    $index = '۱۲۳۴۵'.IndexOf([string]$choice)
    if ($choice -match '^[1-5]$') { $index = [int]$choice - 1 }
    if ($index -lt 0 -or $choice.Length -ne 1) { Invalid }
    if ($index -eq 3) {
        Get-NetFirewallRule -PolicyStore ActiveStore | Select-Object DisplayName,Direction,Action,Enabled | Out-Host
        $mode = Read-Host (Text '1 Open TCP   2 Close TCP   Enter Exit' '۱ باز کردن TCP   ۲ بستن TCP   ورود برای خروج')
        if (!$mode) { return }
        if ($mode -in '1','۱') { $mode = 'open' }
        elseif ($mode -in '2','۲') { $mode = 'close' }
        else { Invalid }
        $items = @('firewall',$mode,(Read-Host (Text Port پورت)))
        break
    }
    $items = @(('look' ,'update','harden','firewall','undo')[$index])
}
$op = $items[0]
if ($op -eq 'look') {
    if ($items.Count -eq 1) { Look; return }
    if ($items.Count -ne 2 -or $items[1] -ne '--json') { Invalid }
    ConvertTo-Json -InputObject @{report=@(Look)} | Out-File maddix.json -Encoding utf8 -NoClobber
    return
}
if ($op -eq 'update') {
    if ($items.Count -gt 2) { Invalid }
    $source = $items[1]
    if (!$source) { $source = Read-Host 'winget / windows' }
    if ($source -notin 'winget','windows') { Invalid }
    Text 'Install available updates. A restart may be needed.' 'به‌روزرسانی‌ها نصب می‌شوند. شاید راه‌اندازی دوباره لازم باشد.'
    Confirm-Step
    if ($source -eq 'winget') { & winget.exe upgrade --all; exit $LASTEXITCODE }
    $session = New-Object -ComObject Microsoft.Update.Session
    $updates = New-Object -ComObject Microsoft.Update.UpdateColl
    foreach ($u in $session.CreateUpdateSearcher().Search('IsInstalled=0 and IsHidden=0').Updates) {
        if ($u.EulaAccepted -and !$u.InstallationBehavior.CanRequestUserInput) { [void]$updates.Add($u) }
        else { Text 'Skipped interactive update or pending licence.' 'به‌روزرسانی نیازمند تعامل یا پذیرش مجوز رد شد.' }
    }
    if (!$updates.Count) { return }
    $loader = $session.CreateUpdateDownloader()
    $loader.Updates = $updates
    if ($loader.Download().ResultCode -ne 2) { throw 'Download' }
    $installer = $session.CreateUpdateInstaller()
    $installer.Updates = $updates
    $result = $installer.Install()
    $result | Select-Object ResultCode,RebootRequired
    if ($result.ResultCode -ne 2) { throw 'Windows Update' }
    return
}
if ($op -eq 'firewall' -and $items.Count -eq 1) {
    Get-NetFirewallRule -PolicyStore ActiveStore | Select-Object DisplayName,Direction,Action,Enabled,@{n='Port';e={($_ | Get-NetFirewallPortFilter).LocalPort}}
    Text 'Use firewall open PORT or firewall close PORT (TCP).' 'از firewall open PORT یا firewall close PORT برای TCP استفاده کنید.'
    return
}
$history = @()
if (Test-Path $store) { $history = @((Get-Item $store).GetValue('History',@()) | Where-Object { $_ }) }
$undo = $op -eq 'undo'
if ($undo) {
    if (!$history.Count -or $items.Count -ne 1) { Invalid }
    $entry = $history[-1] | ConvertFrom-Json
    Text 'Restore previous state' 'بازگردانی وضعیت قبلی'
} elseif ($op -eq 'harden' -and $items.Count -eq 1) {
    $old = $null
    if (Test-Path $policy) { $old = (Get-Item $policy).GetValue($keyName) }
    if ($null -ne $old -and $old -isnot [int]) { Invalid }
    $entry = @{kind='policy'; old=$old}
} elseif ($op -eq 'firewall' -and $items.Count -eq 3) {
    if ($items[1] -notin 'open','close' -or $items[2] -notmatch '^[1-9][0-9]{0,4}$' -or [int]$items[2] -gt 65535) { Invalid }
    $entry = @{kind='rule';port=[int]$items[2];verb=$items[1];name="Maddix-$([guid]::NewGuid())"}
} else { Invalid }
if ($entry.kind -eq 'policy') {
    Text 'Disable AutoRun on all drives to limit automatic execution.' 'برای محدود کردن اجرای خودکار، AutoRun در همهٔ درایوها غیرفعال می‌شود.'
    if ($undo -and (Get-Item $policy).GetValue($keyName) -ne 255) { Invalid }
} elseif ($entry.kind -eq 'rule') {
    if ($entry.verb -eq 'open') { Text "Open TCP $($entry.port)" "باز کردن TCP $($entry.port)" }
    else { Text "Close TCP $($entry.port)" "بستن TCP $($entry.port)" }
    Text 'Changes inbound access. Block rules take priority.' 'دسترسی ورودی تغییر می‌کند. قانون مسدودسازی اولویت دارد.'
    if (!$undo -or $entry.verb -eq 'open') {
        if (Get-Command sshd.exe -ErrorAction SilentlyContinue) {
            $settings = & sshd.exe -T
            if ($LASTEXITCODE -or $settings -contains "port $($entry.port)") { Invalid }
        }
        if ((Get-ItemProperty "$rdp\WinStations\RDP-Tcp").PortNumber -eq $entry.port) { Invalid }
        if ($entry.port -in 22,3389) { Invalid }
    }
    if (($entry.verb -eq 'close') -xor $undo) {
        if ((Get-NetTCPConnection | Where-Object { $_.LocalPort -eq $entry.port -and $_.State -eq 'Established' })) { Invalid }
    }
} else { Invalid }
function Remove-Last {
    if ($history.Count -eq 1) { Remove-ItemProperty $store History }
    else { Set-ItemProperty $store History -Value ([string[]]$history[0..($history.Count-2)]) }
}
Confirm-Step
if (!$undo) {
    if (!(Test-Path $store)) { New-Item $store | Out-Null }
    $history += ($entry | ConvertTo-Json -Compress)
    New-ItemProperty $store History -PropertyType MultiString -Value $history -Force | Out-Null
}
try {
if ($entry.kind -eq 'policy') {
    if (!(Test-Path $policy)) { New-Item $policy | Out-Null }
    if ($undo -and $null -eq $entry.old) { Remove-ItemProperty $policy $keyName }
    else {
        $value = if ($undo) { $entry.old } else { 255 }
        New-ItemProperty $policy $keyName -PropertyType DWord -Value $value -Force | Out-Null
    }
} elseif ($undo) { Remove-NetFirewallRule -Name $entry.name }
else {
    $action = if ($entry.verb -eq 'open') { 'Allow' } else { 'Block' }
    New-NetFirewallRule -Name $entry.name -DisplayName $entry.name -Direction Inbound -Protocol TCP -LocalPort $entry.port -Action $action
}
} catch {
    if (!$undo) { Remove-Last }
    throw
}
if ($undo) { Remove-Last }
