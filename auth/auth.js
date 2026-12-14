// Infinite AI account pages: email verification and password reset.
//
// The email link carries a one-time token_hash. This page sends it to Supabase Auth
// (POST /auth/v1/verify) and shows success only when Supabase accepts it and the
// returned user really has a confirmed email. The session Supabase returns is used only
// for that check (and, on the reset page, to set the new password) and is then signed
// out: this page never keeps a sign-in, never writes to storage, and removes the token
// from the address bar straight away.
(function () {
  "use strict";
  var cfg = window.INFINITE_AI_AUTH || {};
  var page = document.body.getAttribute("data-page");
  var base = String(cfg.supabaseUrl || "").replace(/\/+$/, "");
  var COOLDOWN_SECONDS = 60;
  // Where these pages live (…/auth), for the return address in new emails.
  function pagesBase() { return location.origin + location.pathname.replace(/\/(verified|reset)\/.*$/, ""); }

  var $ = function (id) { return document.getElementById(id); };
  var show = function (id) { $(id).classList.remove("hidden"); };
  var hide = function (id) { $(id).classList.add("hidden"); };
  function only(id) {
    ["state-loading", "state-success", "state-error", "state-form"].forEach(function (s) { if ($(s)) hide(s); });
    show(id);
  }

  // Read the link, then remove it from the address bar and history.
  var query = new URLSearchParams(location.search);
  var fragment = new URLSearchParams(location.hash.replace(/^#/, ""));
  var link = {
    tokenHash: query.get("token_hash"),
    type: query.get("type") || fragment.get("type"),
    errorCode: fragment.get("error_code") || query.get("error_code"),
    errorDescription: fragment.get("error_description") || query.get("error_description"),
    accessToken: fragment.get("access_token"),
  };
  // Supabase's standard emails send a password reset back to the same address as a
  // verification; pass it on to the reset page with the fragment intact.
  if (page !== "reset" && link.accessToken && link.type === "recovery") {
    location.replace("../reset/" + location.hash);
    return;
  }
  if (location.search || location.hash) history.replaceState(null, "", location.pathname);

  function api(path, options) {
    var headers = { apikey: cfg.anonKey, "Content-Type": "application/json" };
    if (options && options.token) headers.Authorization = "Bearer " + options.token;
    return fetch(base + "/auth/v1/" + path, {
      method: (options && options.method) || "GET",
      headers: headers,
      body: options && options.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }).then(function (r) {
      return r.text().then(function (t) {
        var data = {};
        try { data = t ? JSON.parse(t) : {}; } catch (e) { data = {}; }
        return { ok: r.ok, status: r.status, data: data };
      });
    });
  }

  function signOut(token, scope) {
    if (!token) return Promise.resolve();
    return api("logout?scope=" + (scope || "local"), { method: "POST", token: token }).catch(function () {});
  }

  // A token Supabase could have issued is 56 hex characters (pkce_ prefix allowed). Anything
  // else was altered or cut off, so say "isn't valid" instead of "expired".
  function malformed(hash) { return !/^(pkce_)?[0-9a-f]{56}$/.test(hash || ""); }
  var invalidLink = { title: "This link isn't valid", text: "The link was changed or cut off, so it can't be checked.", hint: "Open the newest email from Infinite AI and click its button, or send a new email below.", resend: true };

  // Turns a Supabase Auth error into words a person can act on.
  function explain(result) {
    var code = (result.data && (result.data.error_code || result.data.code)) || "";
    var status = result.status;
    var forVerify = page === "verified";
    if (code === "otp_expired" || code === "flow_state_expired") {
      return {
        title: forVerify ? "This verification link has expired" : "This reset link has expired",
        text: "Links work once and expire after 24 hours, so this one has either expired or been used already.",
        hint: forVerify ? "If you already verified your email, it's done: go back to Infinite AI and log in. Otherwise send yourself a new link below." : "Send yourself a new reset link below.",
        resend: true,
      };
    }
    if (code === "user_not_found") {
      return { title: "Account not found", text: "There is no Infinite AI account for this link. It may have been deleted.", hint: "You can create a new account in the Infinite AI app.", resend: false };
    }
    if (code === "email_address_invalid" || code === "validation_failed" || code === "bad_jwt" || code === "otp_disabled" || status === 400 || status === 401 || status === 403 || status === 404 || status === 422) {
      return { title: forVerify ? "This verification link isn't valid" : "This reset link isn't valid", text: "The link is incomplete or has been changed. Open the newest email from Infinite AI and click its button, rather than copying the link.", hint: "", resend: true };
    }
    if (status === 429) {
      return { title: "Too many attempts", text: "Supabase has paused requests from this connection for a few minutes.", hint: "Wait a few minutes, then try the link again.", resend: false, retry: true };
    }
    return { title: "The account service had a problem", text: "Supabase Auth didn't finish the request (HTTP " + status + "). Your link has not been used up.", hint: "Try again in a minute.", resend: false, retry: true };
  }

  function showError(e) {
    $("error-title").textContent = e.title;
    $("error-text").textContent = e.text;
    if (e.hint) { $("error-hint").textContent = e.hint; show("error-hint"); } else hide("error-hint");
    if (e.retry) show("retry"); else hide("retry");
    only("state-error");
    if (e.resend) show("resend"); else hide("resend");
  }

  var networkError = {
    title: "Can't reach the Infinite AI account service",
    text: "Your device couldn't connect. Your link has not been used up.",
    hint: "Check your internet connection, then press Try again.",
    retry: true,
  };

  function appButton(href) {
    var button = $("open-app");
    button.setAttribute("href", href);
    button.addEventListener("click", function () {
      // If the app opened, this page loses focus. If not, point at the manual steps.
      setTimeout(function () {
        if (document.visibilityState === "visible" && document.hasFocus()) {
          $("manual").classList.add("highlight");
          $("manual").scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 1800);
    });
  }

  // ---------- Email verification ----------
  function verifiedSuccess(email) {
    if (email) { $("success-email-value").textContent = email; show("success-email"); }
    appButton((cfg.appLinks && cfg.appLinks.verified) || "infinite-ai://auth/verified");
    only("state-success");
    hide("resend");
  }

  function confirmWithUser(token) {
    // Success only if Supabase itself says this user's email is confirmed.
    return api("user", { token: token }).then(function (r) {
      var confirmed = r.ok && r.data && (r.data.email_confirmed_at || r.data.confirmed_at);
      return signOut(token).then(function () {
        if (confirmed) verifiedSuccess(r.data.email);
        else showError({ title: "Verification incomplete", text: "Supabase did not report this email as verified.", hint: "Send yourself a new link below.", resend: true });
      });
    });
  }

  function runVerify() {
    only("state-loading");
    if (!base || !cfg.anonKey) {
      showError({ title: "This page isn't set up", text: "The account service address is missing from this page.", hint: "", resend: false });
      return;
    }
    if (link.errorCode) {
      showError(explain({ status: 403, data: { error_code: link.errorCode } }));
      return;
    }
    if (link.accessToken) {
      confirmWithUser(link.accessToken).catch(function () { showError(networkError); });
      return;
    }
    var type = link.type === "signup" ? "signup" : link.type === "email" ? "email" : null;
    if (!link.tokenHash || !type) {
      showError({ title: "Verification incomplete", text: "This page needs the link from your verification email, and that link wasn't complete.", hint: "Open the newest email from Infinite AI and click VERIFY MY EMAIL, or send a new one below.", resend: true });
      return;
    }
    if (malformed(link.tokenHash)) { showError(invalidLink); return; }
    api("verify", { method: "POST", body: { type: type, token_hash: link.tokenHash } })
      .then(function (r) {
        if (!r.ok) { showError(explain(r)); return; }
        var user = r.data.user || {};
        var token = r.data.access_token;
        if (user.email_confirmed_at || user.confirmed_at) {
          link.tokenHash = null; // used up
          return signOut(token).then(function () { verifiedSuccess(user.email); });
        }
        return token ? confirmWithUser(token) : showError({ title: "Verification incomplete", text: "Supabase did not confirm this email.", hint: "Send yourself a new link below.", resend: true });
      })
      .catch(function () { showError(networkError); });
  }

  // ---------- Password reset ----------
  var recoveryToken = null;

  function runReset() {
    only("state-loading");
    if (!base || !cfg.anonKey) {
      showError({ title: "This page isn't set up", text: "The account service address is missing from this page.", hint: "", resend: false });
      return;
    }
    if (link.errorCode) { showError(explain({ status: 403, data: { error_code: link.errorCode } })); return; }
    // Supabase's standard reset email signs the person in and returns the session in the fragment.
    if (link.accessToken && link.type === "recovery") {
      recoveryToken = link.accessToken;
      link.accessToken = null;
      api("user", { token: recoveryToken }).then(function (r) {
        if (!r.ok) { recoveryToken = null; showError(explain(r)); return; }
        $("form-email").textContent = (r.data && r.data.email) || "your account";
        only("state-form");
        $("new-password").focus();
      }).catch(function () { showError(networkError); });
      return;
    }
    if (!link.tokenHash || link.type !== "recovery") {
      showError({ title: "This reset link is incomplete", text: "This page needs the link from your password reset email.", hint: "Send yourself a new reset link below.", resend: true });
      return;
    }
    if (malformed(link.tokenHash)) { showError(invalidLink); return; }
    api("verify", { method: "POST", body: { type: "recovery", token_hash: link.tokenHash } })
      .then(function (r) {
        if (!r.ok) { showError(explain(r)); return; }
        link.tokenHash = null;
        recoveryToken = r.data.access_token;
        $("form-email").textContent = (r.data.user && r.data.user.email) || "your account";
        only("state-form");
        $("new-password").focus();
      })
      .catch(function () { showError(networkError); });
  }

  function setupPasswordForm() {
    var form = $("password-form");
    if (!form) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var note = $("password-note");
      var pw = $("new-password").value;
      var again = $("confirm-password").value;
      note.className = "note bad";
      if (pw.length < 8 || pw.length > 128) { note.textContent = "Use 8 to 128 characters."; return; }
      if (pw !== again) { note.textContent = "The two passwords don't match."; return; }
      $("password-button").disabled = true;
      note.className = "note";
      note.textContent = "Saving…";
      api("user", { method: "PUT", token: recoveryToken, body: { password: pw } })
        .then(function (r) {
          if (!r.ok) {
            var code = r.data && r.data.error_code;
            note.className = "note bad";
            note.textContent = code === "weak_password" ? "That password is too easy to guess. " + ((r.data.weak_password && r.data.weak_password.reasons) || []).join(", ")
              : code === "same_password" ? "Choose a password different from your old one."
              : "Supabase didn't accept the new password (" + (r.data.msg || ("HTTP " + r.status)) + ").";
            $("password-button").disabled = false;
            return;
          }
          // Sign out everywhere: other devices must use the new password.
          return signOut(recoveryToken, "global").then(function () {
            recoveryToken = null;
            $("new-password").value = ""; $("confirm-password").value = "";
            appButton((cfg.appLinks && cfg.appLinks.passwordReset) || "infinite-ai://auth/password-reset");
            only("state-success");
          });
        })
        .catch(function () {
          note.className = "note bad";
          note.textContent = "Can't reach the account service. Check your connection and try again.";
          $("password-button").disabled = false;
        });
    });
  }

  // ---------- Resend (verification email or reset link) ----------
  function setupResend() {
    var form = $("resend-form");
    if (!form) return;
    var timer = null;
    function cooldown(seconds) {
      var button = $("resend-button");
      var label = button.getAttribute("data-label") || button.textContent;
      button.setAttribute("data-label", label);
      button.disabled = true;
      var left = seconds;
      clearInterval(timer);
      timer = setInterval(function () {
        left -= 1;
        button.textContent = left > 0 ? "WAIT " + left + "s" : label;
        if (left <= 0) { clearInterval(timer); button.disabled = false; }
      }, 1000);
      button.textContent = "WAIT " + left + "s";
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var note = $("resend-note");
      var email = $("resend-email").value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        note.className = "note bad"; note.textContent = "Enter a valid email address."; return;
      }
      $("resend-button").disabled = true;
      note.className = "note"; note.textContent = "Sending…";
      var request = page === "reset"
        ? api("recover?redirect_to=" + encodeURIComponent(pagesBase() + "/reset/"), { method: "POST", body: { email: email } })
        : api("resend", { method: "POST", body: { type: "signup", email: email, options: { email_redirect_to: pagesBase() + "/verified/" } } });
      request.then(function (r) {
        if (r.ok) {
          note.className = "note ok";
          note.textContent = page === "reset"
            ? "If that address has an Infinite AI account, a reset link is on its way. Check your inbox and spam folder."
            : "If that address has an account that still needs verifying, a new link is on its way. Check your inbox and spam folder.";
          cooldown(COOLDOWN_SECONDS);
        } else if (r.status === 429) {
          note.className = "note bad";
          note.textContent = "An email was sent very recently. Please wait a minute before asking for another.";
          cooldown(COOLDOWN_SECONDS);
        } else {
          note.className = "note bad";
          note.textContent = "The email couldn't be sent (" + ((r.data && r.data.msg) || ("HTTP " + r.status)) + ").";
          $("resend-button").disabled = false;
        }
      }).catch(function () {
        note.className = "note bad";
        note.textContent = "Can't reach the account service. Check your connection and try again.";
        $("resend-button").disabled = false;
      });
    });
  }

  $("retry").addEventListener("click", function () { if (page === "reset") runReset(); else runVerify(); });
  setupResend();
  setupPasswordForm();
  if (page === "reset") runReset(); else runVerify();
})();
