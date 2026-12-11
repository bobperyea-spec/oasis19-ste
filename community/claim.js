(function () {
'use strict';
// Claim a private preview page (2026-12-11). The page stays hidden until its owner claims it here.
var SB_URL = 'https://qcsnxchphbtgumdazbpq.supabase.co';
var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFjc254Y2hwaGJ0Z3VtZGF6YnBxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMzNzc0NDQsImV4cCI6MjEwODk1MzQ0NH0.9iTTsSe09SQR_I3RGaYWrPUv8wR3H0pGyYJIFc-abgQ';
var COMMON = ['password','password1','1234567890','qwertyuiop','iloveyou123','letmein123','welcome123','admin12345','1q2w3e4r5t'];
function $(id) { return document.getElementById(id); }
function msg(t) { $('c-msg').textContent = t || ''; }
function show(id) { ['c-signed','c-new','c-signin'].forEach(function (k) { $(k).hidden = (k !== id); }); msg(''); }

var code = (new URLSearchParams(location.search).get('code') || '').toLowerCase();
if (!/^[a-f0-9]{40}$/.test(code)) { $('c-intro').textContent = 'This claim link is not valid. Please ask the person who sent it for a new one.'; return; }
if (typeof supabase === 'undefined' || !supabase.createClient) { $('c-intro').textContent = 'This page could not load a required component. Please refresh.'; return; }
var sb = supabase.createClient(SB_URL, SB_KEY);
var bizName = '';
var claiming = false;

function finished(slug) {
  $('c-title').textContent = 'Your page is live!';
  $('c-intro').innerHTML = '';
  var p = document.createElement('p');
  p.textContent = 'Thank you for joining Oasis19. ' + (bizName || 'Your business') + ' now has its own public page. We also emailed you the link.';
  var a = document.createElement('a');
  a.className = 'btn'; a.href = '/b/' + slug; a.textContent = 'See my page';
  $('c-intro').appendChild(p); $('c-intro').appendChild(a);
  ['c-signed','c-new','c-signin'].forEach(function (k) { $(k).hidden = true; });
  msg('');
}

async function claim() {
  if (claiming) return;
  claiming = true;
  msg('Publishing your page...');
  try {
    var r = await sb.rpc('claim_business', { p_code: code });
    if (r.error) { msg(r.error.message || 'We could not claim this page. Please try again.'); return; }
    finished(r.data);
  } catch (e) { msg('Something went wrong. Please try again.'); }
  finally { claiming = false; }
}

async function showSignedIn(session) {
  $('c-who').textContent = (session && session.user && session.user.email) || 'your account';
  show('c-signed');
}

async function start() {
  try {
    var p = await sb.rpc('preview_business', { p_code: code });
    if (p.error || !p.data || !p.data.name) {
      $('c-intro').textContent = 'This page was already claimed, or the link is not valid. If it was you, sign in to Oasis19 to see it.';
      return;
    }
    bizName = p.data.name;
    $('c-title').textContent = 'Claim ' + bizName + ' on Oasis19';
    $('c-intro').textContent = 'This free page was built from your website. Make it yours and it goes live, linked to your site and listed in the Oasis19 business directory. You can change anything after you claim it.';
    $('c-back').href = '/business.php?preview=' + code;
    $('c-back').textContent = 'Back to the preview';
  } catch (e) { $('c-intro').textContent = 'This page could not be loaded right now. Please try again in a few minutes.'; return; }
  var s = await sb.auth.getSession();
  if (s.data && s.data.session) showSignedIn(s.data.session); else show('c-new');
}

sb.auth.onAuthStateChange(function (ev, session) {
  if (ev === 'SIGNED_IN' && session && bizName && $('c-new').hidden === false) showSignedIn(session);
});

$('c-claim').addEventListener('click', claim);
$('c-switch').addEventListener('click', async function (ev) { ev.preventDefault(); await sb.auth.signOut(); show('c-new'); });
$('c-to-signin').addEventListener('click', function (ev) { ev.preventDefault(); show('c-signin'); });
$('c-to-new').addEventListener('click', function (ev) { ev.preventDefault(); show('c-new'); });

$('c-new').addEventListener('submit', async function (ev) {
  ev.preventDefault();
  ['c-name','c-email','c-pass','c-agree'].forEach(function (k) { $('err-' + k).textContent = ''; });
  msg('');
  var name = $('c-name').value.trim(), email = $('c-email').value.trim(), pass = $('c-pass').value, bad = false;
  if (name.length < 2) { $('err-c-name').textContent = 'Please enter your name.'; bad = true; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $('err-c-email').textContent = 'Please enter a valid email address.'; bad = true; }
  if (pass.length < 10) { $('err-c-pass').textContent = 'Please use at least 10 characters.'; bad = true; }
  else if (COMMON.indexOf(pass.toLowerCase()) >= 0 || /^(.)\1+$/.test(pass)) { $('err-c-pass').textContent = 'That password is too easy to guess. Please pick another.'; bad = true; }
  if (!$('c-agree').checked) { $('err-c-agree').textContent = 'Please agree to continue.'; bad = true; }
  if (bad) return;
  $('c-submit').disabled = true;
  try {
    var username = name.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20);
    var r = await sb.auth.signUp({ email: email, password: pass, options: {
      emailRedirectTo: location.origin + '/community/claim.html?code=' + code,
      data: { username: username, display_name: name.slice(0, 40) }
    } });
    if (r.error) {
      msg(/already|registered/i.test(r.error.message || '') ? 'That email already has an Oasis19 account. Use Sign in instead.' : (r.error.message || 'We could not create your account. Please try again.'));
      return;
    }
    if (r.data && r.data.session) { await claim(); }
    else {
      $('c-new').hidden = true;
      msg('Almost there: we sent a confirmation link to ' + email + '. Click it, and you will come back here to publish your page.');
    }
  } catch (e) { msg('Something went wrong. Please try again.'); }
  finally { $('c-submit').disabled = false; }
});

$('c-signin').addEventListener('submit', async function (ev) {
  ev.preventDefault();
  msg('');
  $('s-submit').disabled = true;
  try {
    var r = await sb.auth.signInWithPassword({ email: $('s-email').value.trim(), password: $('s-pass').value });
    if (r.error) { msg('That email and password did not match. Please try again.'); return; }
    await claim();
  } catch (e) { msg('Something went wrong. Please try again.'); }
  finally { $('s-submit').disabled = false; }
});

start();
})();
