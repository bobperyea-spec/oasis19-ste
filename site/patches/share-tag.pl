#!/usr/bin/perl
# Patches the live community/app.js (not stored in this repo) so that:
#  - the @ list offers any member who isn't hidden or blocked (it only offered mutual follows, so it was empty)
#  - the @ list and @name links also work in comments
#  - alerts say "shared a post with you" / "tagged you in a comment" and open the post itself
# Safe to run every time: skips when already patched, and changes nothing unless every piece is found exactly once.
use strict; use warnings;
my $f = shift or die "usage: share-tag.pl app.js\n";
open(my $in, '<:raw', $f) or die "cannot read $f\n"; local $/; my $s = <$in>; close $in;
exit 0 if index($s, 'share-tag-2026-12-25') >= 0;
my @r = (
 ["sb.rpc('mutual_suggestions', { q: f.q })", "sb.rpc('search_mentionable', { q: f.q }) /* share-tag-2026-12-25 */"],
 ["ta.matches('textarea.compose-input')", "ta.matches('textarea.compose-input, .comment-row input')"],
 ["document.querySelectorAll('.post-body:not([data-tg])')", "document.querySelectorAll('.post-body:not([data-tg]), .cm-body:not([data-tg])')"],
 ["h('br'), c.body);", "h('br'), h('span', { class: 'cm-body', text: c.body }));"],
 ["+ ' tagged you' }", "+ (n.kind === 'share' ? ' shared a post with you' : n.kind === 'comment_mention' ? ' tagged you in a comment' : ' tagged you') }"],
 ["if (n.oasis_id) go('oasis', n.oasis_id);", "if (n.post_id && window.o19OpenPost) window.o19OpenPost(n.post_id); else if (n.oasis_id) go('oasis', n.oasis_id);"],
);
for my $p (@r) { my ($a, $b) = @$p; my $n = 0; my $i = 0; while (($i = index($s, $a, $i)) >= 0) { $n++; $i += length $a; } if ($n != 1) { print STDERR "share-tag patch skipped: '$a' found $n times\n"; exit 0; } }
for my $p (@r) { my ($a, $b) = @$p; my $i = index($s, $a); substr($s, $i, length $a) = $b; }
open(my $out, '>:raw', "$f.tmp") or die; print $out $s; close $out; rename "$f.tmp", $f or die;
print "share-tag patch applied\n";
