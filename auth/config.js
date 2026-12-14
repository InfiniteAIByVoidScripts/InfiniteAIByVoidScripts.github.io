// Public settings for the Infinite AI account pages. Both values are public by design:
// the project URL and the anon (publishable) key are also inside the desktop app.
// Never put a service-role key, Stripe key or any other secret in this folder.
window.INFINITE_AI_AUTH = {
  supabaseUrl: "https://wkyroikbvrytajxcdsut.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndreXJvaWtidnJ5dGFqeGNkc3V0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NjgzMjgsImV4cCI6MjExMjA0NDMyOH0.voZzyDlDZXxRu448m3U3Y17HG65b5huSTDrH6l1z_zs",
  appLinks: {
    verified: "infinite-ai://auth/verified",
    passwordReset: "infinite-ai://auth/password-reset",
  },
};
