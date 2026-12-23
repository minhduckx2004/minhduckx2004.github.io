#!/usr/bin/env bash
# Đẩy bản đã commit lên trang công khai, không kèm lịch sử và email riêng.
set -e
cd "$(dirname "$0")/.."
KHO=https://github.com/minhduckx2004/minhduckx2004.github.io.git
gh=$(command -v gh || echo /d/CongCu/gh/bin/gh.exe)
day() { git -c credential.helper= -c credential.helper="!$gh auth git-credential" "$@"; }
export GIT_AUTHOR_NAME="Nguyễn Minh Đức" GIT_AUTHOR_EMAIL=117697537+minhduckx2004@users.noreply.github.com
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL=$GIT_AUTHOR_EMAIL
cha=$(day ls-remote "$KHO" refs/heads/main | cut -f1)
[ -n "$cha" ] && day fetch -q "$KHO" main
ban=$(git commit-tree "HEAD^{tree}" ${cha:+-p $cha} -m "${1:-Cập nhật trang portfolio}" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>")
day push -q "$KHO" "$ban:refs/heads/main"
echo "Đã đăng $ban"
