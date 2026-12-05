import { useState, FormEvent } from "react";
import { useNavigate, Link, useSearchParams } from "react-router";
import { Lock, Mail, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { useLogin, useRequestPasswordReset } from "@/hooks/api/useAuth";
import { ApiError } from "@/lib/api";
import { AuthSplitLayout } from "@/components/auth-split-layout";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const loginMutation = useLogin();
  const resetMutation = useRequestPasswordReset();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(
    searchParams.get("expired") ? "Votre session a expiré. Merci de vous reconnecter." : "",
  );

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setError("Veuillez saisir votre email et votre mot de passe.");
      return;
    }

    try {
      const { user } = await loginMutation.mutateAsync({
        email: trimmedEmail,
        password: trimmedPassword,
        remember,
      });

      toast.success("Connexion réussie !", {
        description: `Bienvenue, ${user.fullName} !`,
      });

      navigate("/");
    } catch (err: unknown) {
      const message =
        err instanceof ApiError
          ? err.status === 429
            ? "Trop de tentatives. Merci de réessayer dans quelques minutes."
            : err.message
          : "Une erreur est survenue. Veuillez réessayer.";
      setError(message);
      toast.error("Erreur de connexion", { description: message });
    }
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await resetMutation.mutateAsync(forgotEmail.trim());
      toast.success("E-mail envoyé", {
        description: "Si cette adresse existe, un lien de réinitialisation a été envoyé.",
      });
      setForgotOpen(false);
      setForgotEmail("");
    } catch {
      toast.error("Une erreur est survenue. Veuillez réessayer.");
    }
  };

  const isLoading = loginMutation.isPending;

  return (
    <>
      <AuthSplitLayout
        welcomeTitle="Bienvenue"
        headline="Eray Digital CRM"
        description="Votre espace unifié de gestion commerciale, suivi client et pilotage d'opportunités au quotidien."
      >
        <div className="mb-6 text-left">
          <h2 className="text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-foreground tracking-tight font-display">
            Connexion
          </h2>
          <p className="text-xs text-slate-400 dark:text-muted-foreground mt-1">
            Saisissez vos identifiants pour accéder à votre espace de travail
          </p>
        </div>

        {/* Error panel */}
        {error && (
          <div className="bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400 px-3.5 py-2.5 rounded-lg text-xs font-semibold mb-5 border-l-4 border-l-red-600 text-left flex items-start gap-2.5 animate-fade-in">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label htmlFor="email" className="sr-only">
              Adresse email
            </label>
            <div className="relative flex items-center bg-slate-100/90 dark:bg-muted/40 rounded-lg border border-transparent focus-within:bg-white dark:focus-within:bg-card focus-within:border-[#0e59a8]/40 focus-within:ring-2 focus-within:ring-[#0e59a8]/15 transition-all">
              <span className="pl-3.5 pr-2.5 text-slate-700 dark:text-slate-300 shrink-0">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                id="email"
                placeholder="Adresse email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full py-3 pr-4 text-sm bg-transparent outline-none text-slate-900 dark:text-foreground placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="sr-only">
              Mot de passe
            </label>
            <div className="relative flex items-center bg-slate-100/90 dark:bg-muted/40 rounded-lg border border-transparent focus-within:bg-white dark:focus-within:bg-card focus-within:border-[#0e59a8]/40 focus-within:ring-2 focus-within:ring-[#0e59a8]/15 transition-all">
              <span className="pl-3.5 pr-2.5 text-slate-700 dark:text-slate-300 shrink-0">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="Mot de passe"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full py-3 pr-2 text-sm bg-transparent outline-none text-slate-900 dark:text-foreground placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                className="pr-3.5 pl-2 text-[11px] font-bold tracking-wider uppercase text-[#0e59a8] hover:text-[#083c72] dark:text-blue-400 transition-colors focus:outline-none cursor-pointer shrink-0"
              >
                {showPassword ? "Masquer" : "Afficher"}
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs pt-0.5 pb-1 flex-wrap gap-2">
            <label className="flex items-center gap-2 text-slate-600 dark:text-muted-foreground hover:text-foreground cursor-pointer transition-colors select-none">
              <input
                type="checkbox"
                id="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-3.5 h-3.5 border-slate-300 rounded accent-[#084685] cursor-pointer"
              />
              Se souvenir de moi
            </label>
            <button
              type="button"
              onClick={() => {
                setForgotEmail(email);
                setForgotOpen(true);
              }}
              className="text-[#0e59a8] hover:text-[#083c72] dark:text-blue-400 font-semibold transition-colors hover:underline cursor-pointer"
            >
              Mot de passe oublié ?
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-5 bg-[#084685] hover:bg-[#06386b] text-white rounded-lg text-sm font-semibold cursor-pointer transition-all duration-200 active:scale-[0.99] shadow-md shadow-blue-950/15 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Connexion…</span>
              </>
            ) : (
              <span>Se connecter</span>
            )}
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200 dark:border-border/50" />
            <span className="shrink-0 mx-3 text-[11px] font-medium text-slate-400 uppercase">
              ou
            </span>
            <div className="flex-grow border-t border-slate-200 dark:border-border/50" />
          </div>

          <Link
            to="/signup"
            className="block w-full py-2.5 px-5 border border-slate-300 dark:border-border/60 text-slate-700 dark:text-foreground hover:border-[#084685] hover:text-[#084685] dark:hover:border-blue-400 dark:hover:text-blue-400 rounded-lg text-sm font-medium text-center transition-all duration-200"
          >
            Créer un nouveau compte
          </Link>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500 dark:text-muted-foreground">
          Vous n&apos;avez pas de compte ?{" "}
          <Link
            to="/signup"
            className="text-[#0e59a8] dark:text-blue-400 font-semibold hover:underline"
          >
            S&apos;inscrire
          </Link>
        </p>
      </AuthSplitLayout>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleForgotPassword}>
            <DialogHeader>
              <DialogTitle>Mot de passe oublié</DialogTitle>
              <DialogDescription>
                Indiquez votre adresse e-mail, nous vous enverrons un lien de réinitialisation.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <label
                htmlFor="forgot-email"
                className="block font-medium text-xs text-foreground/80 mb-1.5"
              >
                Email
              </label>
              <input
                type="email"
                id="forgot-email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full px-4 py-2.5 border border-border rounded-xl text-sm bg-muted/20 focus:bg-card focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-foreground"
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={resetMutation.isPending} className="w-full">
                {resetMutation.isPending ? "Envoi en cours…" : "Envoyer le lien"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
