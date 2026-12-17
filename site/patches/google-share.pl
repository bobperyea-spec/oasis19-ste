#!/usr/bin/perl
# Patches the live community/app.js (not stored in this repo) so that:
#  - any author can share their own post with Google, unless the oasis owner turned sharing off
#  - the oasis settings window shows the owner's on/off switch (built in tables-extras.js)
# Safe to run every time: skips when already patched, and changes nothing unless every piece is found exactly once.
use strict; use warnings;
my $f = shift or die "usage: google-share.pl app.js\n";
open(my $in, '<:raw', $f) or die "cannot read $f\n"; local $/; my $s = <$in>; close $in;
exit 0 if index($s, 'google-share-2026-12-17') >= 0;
my @r = (
 ['is_private, avatar_url, header_url, owner_id, created_at, kind, max_players, category, sport, league, oasis_members(count)',
  'is_private, avatar_url, header_url, owner_id, created_at, kind, max_players, category, sport, league, allow_google_share, oasis_members(count)'],
 ['oases(id, name, emoji, color, is_private, kind)', 'oases(id, name, emoji, color, is_private, kind, allow_google_share)'],
 ["const isPublicTarget = () => { const pub = (o) => !!o && !o.is_private && o.kind !== 'table'; if (opts.fixedOasis != null) { if (opts.fixedPublic != null) return opts.fixedPublic; return pub(myOases.find((x) => x.id === opts.fixedOasis)); } if (!select || !select.value) return true; return pub(myOases.find((x) => String(x.id) === select.value)); };",
  "const isPublicTarget = () => { /* google-share-2026-12-17 */ const ok = (o) => !(o && o.allow_google_share === false); if (opts.fixedOasis != null) return ok(myOases.find((x) => x.id === opts.fixedOasis)); if (!select || !select.value) return true; return ok(myOases.find((x) => String(x.id) === select.value)); };"],
 ["const pubO = !p.oases || !(p.oases.is_private || p.oases.kind === 'table');", "const pubO = !(p.oases && p.oases.allow_google_share === false);"],
 ["sw, inviteBox, foot, del ?", "sw, (window.o19GshareRow ? window.o19GshareRow(edit ? existing : null) : null), inviteBox, foot, del ?"],
);
for my $p (@r) { my ($a, $b) = @$p; my $n = 0; my $i = 0; while (($i = index($s, $a, $i)) >= 0) { $n++; $i += length $a; } if ($n != 1) { print STDERR "google-share patch skipped: piece found $n times\n"; exit 0; } }
for my $p (@r) { my ($a, $b) = @$p; my $i = index($s, $a); substr($s, $i, length $a) = $b; }
open(my $out, '>:raw', "$f.tmp") or die; print $out $s; close $out; rename "$f.tmp", $f or die;
print "google-share patch applied\n";
