#!/bin/sh
set -eu
umask 077
export LC_ALL=C
lang=en dry=no
say() { if [ "$lang" = fa ]; then echo "$2"; else echo "$1"; fi; }
fail() { say 'Cannot proceed. Check arguments, tools, permissions and saved state.' 'ادامه ممکن نیست. ورودی، ابزار، دسترسی و نسخهٔ ذخیره‌شده را بررسی کنید.' >&2; exit 1; }
ask() {
    [ "$dry" = no ] || exit 0
    say 'Apply? Type yes' 'اعمال شود؟ بله بنویسید'
    read -r answer || exit 1
    case $answer in yes|بله) ;; *) exit 1;; esac
}
[ "${1-}" != --fa ] || { lang=fa; shift; }
[ "${1-}" != --dry-run ] || { dry=yes; shift; }
have() { command -v "$1" >/dev/null 2>&1; }
packages() {
    if have apt-get; then
        if [ "$1" = look ]; then apt-get -s upgrade; else apt-get update && apt-get upgrade; fi
    elif have dnf; then
        if [ "$1" = look ]; then dnf -C check-update || [ $? = 100 ]; else dnf upgrade; fi
    elif have pacman; then
        if [ "$1" = look ]; then pacman -Qu || [ $? = 1 ]; else pacman -Syu; fi
    elif have zypper; then
        if [ "$1" = look ]; then zypper --no-refresh list-updates; else zypper update; fi
    else return 1; fi
}
backend() {
    if have firewall-cmd && firewall-cmd --state >/dev/null 2>&1; then echo firewalld
    elif have ufw && ufw status 2>/dev/null | grep -q '^Status: active'; then echo ufw
    elif have nft; then echo nft
    else echo unknown; fi
}
rules() {
    case $(backend) in
        firewalld) firewall-cmd --list-all-zones;;
        ufw) ufw status verbose;;
        nft) nft list ruleset;;
        *) return 1;;
    esac
}
if [ $# = 0 ]; then
    echo 'ARX / Maddix Suite   [fa فارسی]'
    say '1 Look   2 Update   3 Harden   4 Firewall   5 Undo' '۱ بررسی   ۲ به‌روزرسانی   ۳ ایمن‌سازی   ۴ دیوارهٔ آتش   ۵ بازگردانی'
    read -r choice
    case $choice in
        fa) [ "$dry" = no ] || exec sh "$0" --fa --dry-run
            exec sh "$0" --fa;;
        1|۱) set -- look;;
        2|۲) set -- update;;
        3|۳) set -- harden;;
        4|۴)
            rules || fail
            say '1 Open TCP   2 Close TCP   Enter Exit' '۱ باز کردن TCP   ۲ بستن TCP   ورود برای خروج'
            read -r mode
            case $mode in 1|۱) mode=open;; 2|۲) mode=close;; '') exit;; *) fail;; esac
            say Port پورت
            read -r number
            set -- firewall "$mode" "$number";;
        5|۵) set -- undo;;
        *) fail;;
    esac
fi
check() {
    say "$1" "$2"
    shift 2
    "$@" 2>/dev/null || say 'Unknown. Check tool or access.' 'نامشخص. ابزار یا دسترسی را بررسی کنید.'
}
admins() {
    getent passwd | awk -F: '$3==0 {print $1}'
    for group in sudo wheel; do getent group "$group" | cut -d: -f1,4; done
}
look() {
    echo "ARX / Maddix Suite"
    check System سیستم uname -srmo
    check 'Updates (cached)' 'به‌روزرسانی‌ها (حافظهٔ محلی)' packages look
    check Listeners 'پورت‌ها و برنامه‌ها' ss -lntup
    check Firewall 'دیوارهٔ آتش' rules
    case $(backend) in
        ufw|firewalld) say 'Good: firewall service active. Review exceptions.' 'خوب است. دیواره فعال است. استثناها را بررسی کنید.';;
        *) say 'Verify inbound filtering. An empty ruleset leaves services exposed.' 'فیلتر ورودی را بررسی کنید. بدون قانون، سرویس‌ها در دسترس می‌مانند.';;
    esac
    usage=$(df -P 2>/dev/null | awk 'NR>1 && $5+0>=90 {print $NF}')
    if [ -n "$usage" ]; then say "Low space: at least 90% used on $usage" "فضای کم، دست‌کم ۹۰ درصد مصرف شده در $usage"; fi
    check Disks دیسک‌ها df -Ph
    check 'Administrators (UID 0, sudo, wheel)' 'مدیران (شناسهٔ صفر و گروه‌های مدیریت)' admins
    echo SSH
    sshd -T 2>/dev/null | grep -Ei '^(port |permitrootlogin |passwordauthentication |loglevel )' || say Unknown نامشخص
    if sshd -T 2>/dev/null | grep -q '^permitrootlogin yes'; then
        say 'Weak: direct root login allows full control.' 'ضعیف است. ورود مستقیم مدیر اختیار کامل می‌دهد.'
    fi
    check RDP RDP grep -E '^(port|security_layer|crypt_level)=' /etc/xrdp/xrdp.ini
    say 'Failed sign-ins (times only)' 'ورودهای ناموفق (فقط زمان)'
    if recent=$(lastb -n 10 -F 2>/dev/null); then
        echo "$recent" | awk 'match($0, /(Mon|Tue|Wed|Thu|Fri|Sat|Sun) [A-Z][a-z][a-z] +[0-9]+ [0-9:]+ [0-9]+/) {print substr($0,RSTART,RLENGTH)}'
    else say Unknown نامشخص; fi
}
base=/var/lib/maddix-suite
depth=0
while [ -f "$base/$((depth+1))/last" ]; do depth=$((depth+1)); done
if [ "$1" = undo ]; then [ "$depth" -gt 0 ] || fail
else depth=$((depth+1)); fi
state=$base/$depth
config=/etc/ssh/sshd_config
case $1 in
    look)
        if [ $# = 1 ]; then look
        elif [ $# = 2 ] && [ "$2" = --json ]; then
            have python3 || fail
            look | python3 -c 'import json,sys; json.dump({"report":sys.stdin.read().splitlines()},open("maddix.json","x"))'
        else fail; fi
        exit;;
    update)
        [ $# = 1 ] || fail
        say 'Upgrade system packages using configured sources.' 'بسته‌های سیستم از منابع تنظیم‌شده به‌روز می‌شوند.'
        ask
        packages update || fail
        exit;;
    firewall)
        if [ $# = 1 ]; then
            rules || fail
            say 'For changes use firewall open PORT or firewall close PORT (TCP).' 'برای تغییر از firewall open PORT یا firewall close PORT برای TCP استفاده کنید.'
            exit
        fi
        [ $# = 3 ] || fail
        fw=$(backend) action=$2 port=$3;;
    harden|undo)
        [ $# = 1 ] || fail
        if [ "$1" = undo ]; then
            read -r fw action port < "$state/last" || fail
        else fw=ssh action=verbose port=0; fi;;
    *) fail;;
esac
if [ "$fw" = ssh ]; then
    say 'SSH: log more details for auditing. Keep authentication and ports unchanged.' 'برای بررسی ورودها جزئیات بیشتری ثبت می‌شود. روش ورود و پورت تغییر نمی‌کند.'
    have sshd && have systemctl || fail
    if systemctl is-active --quiet sshd; then unit=sshd; else unit=ssh; fi
    systemctl is-active --quiet "$unit" || fail
    sshd -t
else
    case $port in ''|0*|*[!0-9]*) fail;; esac
    [ "$port" -le 65535 ] || fail
    [ "$fw" = "$(backend)" ] || fail
    case $action in open) verdict=accept target=allow;; close) verdict=drop target=deny;; *) fail;; esac
    if [ "$action" = open ]; then say "Open TCP $port ($fw)" "باز کردن TCP $port ($fw)"
    else say "Close TCP $port ($fw)" "بستن TCP $port ($fw)"; fi
    say 'Changes inbound access. Existing policies may take priority.' 'دسترسی ورودی تغییر می‌کند. قوانین قبلی ممکن است اولویت داشته باشند.'
    if { [ "$action" = close ] && [ "$1" != undo ]; } || [ "$action" = open ]; then
        if have sshd; then
            settings=$(sshd -T) || fail
            if echo "$settings" | grep -Eq "^port $port$"; then fail; fi
        fi
        [ "$port" != 22 ] && [ "$port" != 3389 ] || fail
    fi
    if { [ "$action" = close ] && [ "$1" != undo ]; } || { [ "$action" = open ] && [ "$1" = undo ]; }; then
        sockets=$(ss -Htan state established "( sport = :$port )") || fail
        [ -z "$sockets" ] || fail
    fi
fi
[ "$fw" != unknown ] || fail
if [ "$1" = undo ]; then say 'Restore previous state' 'بازگردانی وضعیت قبلی'
else [ ! -e "$state/last" ] || fail; fi
ask
mkdir -p "$state"
mkdir "$base/lock" || fail
trap 'rmdir "$base/lock"' EXIT
if [ "$1" != undo ]; then [ ! -e "$state/last" ] || fail
else [ ! -f "$base/$((depth+1))/last" ] || fail
    [ "$(cat "$state/last")" = "$fw $action $port" ] || fail; fi
case $fw in
    ssh)
        cp -p "$config" "$state/current"
        if [ "$1" = undo ]; then
            cmp -s "$config" "$state/applied" || fail
            cp -p "$state/original" "$state/candidate"
        else
            cp -p "$config" "$state/original"
            { echo 'LogLevel VERBOSE'; cat "$config"; } > "$state/candidate"
            cp "$state/candidate" "$state/applied"
        fi
        sshd -t -f "$state/candidate"
        install_config() {
            staging=$(mktemp "$config.XXXXXX") || return 1
            cp -p "$config" "$staging" && cat "$1" > "$staging" && mv "$staging" "$config"
        }
        if ! install_config "$state/candidate" || ! sshd -t || ! systemctl reload "$unit"; then
            install_config "$state/current"
            fail
        fi;;
    ufw)
        if [ "$1" = undo ]; then listing=$(ufw status) || fail
            echo "$listing" | grep -Eq "^$port/tcp .*# MaddixSuite$depth$" || fail
            ufw delete "$target" "$port/tcp"
        else
            listing=$(ufw status) || fail
            if echo "$listing" | grep -Eq "^$port(/tcp)? "; then fail; fi
            ufw insert 1 "$target" "$port/tcp" comment "MaddixSuite$depth"
        fi;;
    firewalld)
        rule="rule priority=\"-10\" port port=\"$port\" protocol=\"tcp\" $verdict"
        if [ "$1" = undo ]; then firewall-cmd --zone="$(cat "$state/zone")" --remove-rich-rule="$rule"
        else
            firewall-cmd --get-default-zone > "$state/zone"
            if firewall-cmd --query-rich-rule="$rule"; then fail
            else [ $? = 1 ] || fail; fi
            firewall-cmd --add-rich-rule="$rule"
        fi;;
    nft)
        listing=$(nft -a list chain inet filter input) || fail
        if [ "$1" = undo ]; then
            handle=$(echo "$listing" | awk -v tag="\"MaddixSuite$depth\"" 'NF>3 && $(NF-3)==tag {print $NF}')
            case $handle in ''|*[!0-9]*) fail;; esac
            nft delete rule inet filter input handle "$handle"
        else
            case $listing in *MaddixSuite"$depth"*) fail;; esac
            nft insert rule inet filter input tcp dport "$port" "$verdict" comment "\"MaddixSuite$depth\""
        fi;;
    *) fail;;
esac
if [ "$1" = undo ]; then mv "$state/last" "$state/restored"
else echo "$fw $action $port" > "$state/last"; fi
