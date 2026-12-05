import { useState, FormEvent, useMemo } from "react";
import { useNavigate, Link } from "react-router";
import { User, Briefcase, CheckCircle, Info, Lock, Mail, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { useRegister } from "@/hooks/api/useAuth";
import { ApiError } from "@/lib/api";
import { AuthSplitLayout } from "@/components/auth-split-layout";

export default function Signup() {
  const navigate = useNavigate();
  const registerMutation = useRegister();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // --- Password Strength Meter Logic ---
  const strengthScore = useMemo(() => {
    let score = 0;
    if (password.length === 0) return 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const strengthDetails = useMemo(() => {
    const configs = [
      { text: "8 caractères minimum", color: "bg-slate-200" },
      { text: "Faible", color: "bg-red-500" },
      { text: "Moyen", color: "bg-amber-500" },
      { text: "Bon", color: "bg-yellow-500" },
      { text: "Excellent", color: "bg-emerald-500" },
    ];
    return configs[strengthScore];
  }, [strengthScore]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    const trimmedCompany = company.trim();
    const trimmedEmail = email.trim();

    if (!trimmedFirstName || !trimmedLastName || !trimmedEmail || !password || !confirmPassword) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Veuillez saisir une adresse email valide.");
      return;
    }

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    if (!termsAccepted) {
      setError(
        "Vous devez accepter les conditions d'utilisation et la politique de confidentialité.",
      );
      return;
    }

    try {
      const user = await registerMutation.mutateAsync({
        firstName: trimmedFirstName,
        lastName: trimmedLastName,
        email: trimmedEmail,
        password,
        company: trimmedCompany || null,
      });

      setSuccess("Compte créé avec succès ! Redirection vers la page de connexion…");
      toast.success("Compte créé !", {
        description: `Bienvenue ${user.fullName}. Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous.`,
      });

      setTimeout(() => navigate("/login"), 1800);
    } catch (err: unknown) {
      const message =
        err instanceof ApiError ? err.message : "Une erreur est survenue lors de l'inscription.";
      setError(message);
      toast.error("Inscription impossible", { description: message });
    }
  };

  const isLoading = registerMutation.isPending;

  return (
    <AuthSplitLayout
      welcomeTitle="Rejoignez"
      headline="Eray Digital CRM"
      description="Créez votre compte commercial pour centraliser vos clients, relances et devis en un seul endroit."
      compact
    >
      <div className="mb-5 text-left">
        <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 dark:text-foreground tracking-tight font-display">
          Créer un compte
        </h2>
        <p className="text-xs text-slate-400 dark:text-muted-foreground mt-1">
          Remplissez les informations ci-dessous pour vous inscrire
        </p>
      </div>

      {/* Feedback panels */}
      {error && (
        <div className="bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400 px-3.5 py-2.5 rounded-lg text-xs font-semibold mb-4 border-l-4 border-l-red-600 text-left flex items-start gap-2.5">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-green-500/10 text-green-600 dark:bg-green-500/15 dark:text-green-400 px-3.5 py-2.5 rounded-lg text-xs font-semibold mb-4 border-l-4 border-l-green-600 text-left flex items-start gap-2.5 animate-fadeIn">
          <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {/* Signup Form */}
      <form onSubmit={handleSubmit} className="space-y-3 text-left">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1">
            <label htmlFor="firstName" className="sr-only">
              Prénom
            </label>
            <div className="relative flex items-center bg-slate-100/90 dark:bg-muted/40 rounded-lg border border-transparent focus-within:bg-white dark:focus-within:bg-card focus-within:border-[#0e59a8]/40 focus-within:ring-2 focus-within:ring-[#0e59a8]/15 transition-all">
              <span className="pl-3 pr-2 text-slate-700 dark:text-slate-300 shrink-0">
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                id="firstName"
                placeholder="Prénom"
                required
                autoFocus
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full py-2.5 pr-3 text-sm bg-transparent outline-none text-slate-900 dark:text-foreground placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex-1">
            <label htmlFor="lastName" className="sr-only">
              Nom
            </label>
            <div className="relative flex items-center bg-slate-100/90 dark:bg-muted/40 rounded-lg border border-transparent focus-within:bg-white dark:focus-within:bg-card focus-within:border-[#0e59a8]/40 focus-within:ring-2 focus-within:ring-[#0e59a8]/15 transition-all">
              <input
                type="text"
                id="lastName"
                placeholder="Nom"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full py-2.5 px-3.5 text-sm bg-transparent outline-none text-slate-900 dark:text-foreground placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="company" className="sr-only">
            Entreprise
          </label>
          <div className="relative flex items-center bg-slate-100/90 dark:bg-muted/40 rounded-lg border border-transparent focus-within:bg-white dark:focus-within:bg-card focus-within:border-[#0e59a8]/40 focus-within:ring-2 focus-within:ring-[#0e59a8]/15 transition-all">
            <span className="pl-3 pr-2 text-slate-700 dark:text-slate-300 shrink-0">
              <Briefcase className="h-4 w-4" />
            </span>
            <input
              type="text"
              id="company"
              placeholder="Entreprise (optionnel)"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full py-2.5 pr-3 text-sm bg-transparent outline-none text-slate-900 dark:text-foreground placeholder:text-slate-400"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="sr-only">
            Email professionnel
          </label>
          <div className="relative flex items-center bg-slate-100/90 dark:bg-muted/40 rounded-lg border border-transparent focus-within:bg-white dark:focus-within:bg-card focus-within:border-[#0e59a8]/40 focus-within:ring-2 focus-within:ring-[#0e59a8]/15 transition-all">
            <span className="pl-3 pr-2 text-slate-700 dark:text-slate-300 shrink-0">
              <Mail className="h-4 w-4" />
            </span>
            <input
              type="email"
              id="email"
              placeholder="Email professionnel"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full py-2.5 pr-3 text-sm bg-transparent outline-none text-slate-900 dark:text-foreground placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-muted-foreground bg-blue-50/70 dark:bg-muted/30 rounded-lg px-3 py-2 border border-blue-100 dark:border-border/40">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#0e59a8] dark:text-blue-400" />
          <span>Votre compte sera créé avec le rôle Commercial par défaut.</span>
        </div>

        <div>
          <label htmlFor="password" className="sr-only">
            Mot de passe
          </label>
          <div className="relative flex items-center bg-slate-100/90 dark:bg-muted/40 rounded-lg border border-transparent focus-within:bg-white dark:focus-within:bg-card focus-within:border-[#0e59a8]/40 focus-within:ring-2 focus-within:ring-[#0e59a8]/15 transition-all">
            <span className="pl-3 pr-2 text-slate-700 dark:text-slate-300 shrink-0">
              <Lock className="h-4 w-4" />
            </span>
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              placeholder="Mot de passe"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full py-2.5 pr-2 text-sm bg-transparent outline-none text-slate-900 dark:text-foreground placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              className="pr-3 pl-2 text-[10px] font-bold tracking-wider uppercase text-[#0e59a8] hover:text-[#083c72] dark:text-blue-400 transition-colors focus:outline-none cursor-pointer shrink-0"
            >
              {showPassword ? "Masquer" : "Afficher"}
            </button>
          </div>

          {/* Password strength meter */}
          {password.length > 0 && (
            <div className="space-y-1 pt-1.5 px-0.5">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((index) => (
                  <div
                    key={index}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${index <= strengthScore
                        ? strengthDetails.color
                        : "bg-slate-200 dark:bg-slate-800"
                      }`}
                  />
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground font-semibold tracking-wide">
                Force : {strengthDetails.text}
              </p>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="sr-only">
            Confirmer le mot de passe
          </label>
          <div className="relative flex items-center bg-slate-100/90 dark:bg-muted/40 rounded-lg border border-transparent focus-within:bg-white dark:focus-within:bg-card focus-within:border-[#0e59a8]/40 focus-within:ring-2 focus-within:ring-[#0e59a8]/15 transition-all">
            <span className="pl-3 pr-2 text-slate-700 dark:text-slate-300 shrink-0">
              <Lock className="h-4 w-4" />
            </span>
            <input
              type={showConfirmPassword ? "text" : "password"}
              id="confirmPassword"
              placeholder="Confirmer le mot de passe"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full py-2.5 pr-2 text-sm bg-transparent outline-none text-slate-900 dark:text-foreground placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={
                showConfirmPassword ? "Masquer la confirmation" : "Afficher la confirmation"
              }
              className="pr-3 pl-2 text-[10px] font-bold tracking-wider uppercase text-[#0e59a8] hover:text-[#083c72] dark:text-blue-400 transition-colors focus:outline-none cursor-pointer shrink-0"
            >
              {showConfirmPassword ? "Masquer" : "Afficher"}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-muted-foreground hover:text-foreground cursor-pointer transition-colors pt-1 select-none">
          <input
            type="checkbox"
            id="terms"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="w-3.5 h-3.5 mt-0.5 border-slate-300 rounded accent-[#084685] cursor-pointer shrink-0"
          />
          <span>
            J&apos;accepte les{" "}
            <a href="#" className="text-[#0e59a8] dark:text-blue-400 font-semibold hover:underline">
              conditions d&apos;utilisation
            </a>{" "}
            et la{" "}
            <a href="#" className="text-[#0e59a8] dark:text-blue-400 font-semibold hover:underline">
              confidentialité
            </a>
          </span>
        </label>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 px-5 bg-[#084685] hover:bg-[#06386b] text-white rounded-lg text-sm font-semibold cursor-pointer transition-all duration-200 active:scale-[0.99] shadow-md shadow-blue-950/15 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-1"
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
              <span>Création…</span>
            </>
          ) : (
            <span>S&apos;inscrire</span>
          )}
        </button>

        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-slate-200 dark:border-border/50" />
          <span className="shrink-0 mx-3 text-[11px] font-medium text-slate-400 uppercase">ou</span>
          <div className="flex-grow border-t border-slate-200 dark:border-border/50" />
        </div>

        <Link
          to="/login"
          className="block w-full py-2.5 px-5 border border-slate-300 dark:border-border/60 text-slate-700 dark:text-foreground hover:border-[#084685] hover:text-[#084685] dark:hover:border-blue-400 dark:hover:text-blue-400 rounded-lg text-sm font-medium text-center transition-all duration-200"
        >
          Se connecter à un compte existant
        </Link>
      </form>

      <p className="mt-4 text-center text-xs text-slate-500 dark:text-muted-foreground">
        Vous avez déjà un compte ?{" "}
        <Link
          to="/login"
          className="text-[#0e59a8] dark:text-blue-400 font-semibold hover:underline"
        >
          Se connecter
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
