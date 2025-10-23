import { useEffect, useState } from "react";
import { useLocation, useNavigate, type Location } from "react-router-dom";
import { Mail, Lock, Loader2, Building2, User } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

type RegisterFormState = {
  name: string;
  email: string;
  password: string;
};

type LoginFormState = {
  email: string;
  password: string;
};

const DEFAULT_REGISTER_STATE: RegisterFormState = {
  name: "",
  email: "",
  password: "",
};

const DEFAULT_LOGIN_STATE: LoginFormState = {
  email: "",
  password: "",
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { login, register, isAuthenticated, loading, forgotPassword, changePassword, user } = useAuth();

  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [loginState, setLoginState] = useState(DEFAULT_LOGIN_STATE);
  const [registerState, setRegisterState] = useState(DEFAULT_REGISTER_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForgotDialog, setShowForgotDialog] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSubmitting, setForgotSubmitting] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [showChangePasswordDialog, setShowChangePasswordDialog] = useState(false);
  const [pendingCredentials, setPendingCredentials] = useState<LoginFormState | null>(null);
  const [changePasswordState, setChangePasswordState] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [changePasswordError, setChangePasswordError] = useState<string | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !loading && !user?.mustChangePassword) {
      const redirectTo = (location.state as { from?: Location })?.from?.pathname ?? "/";
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, loading, user?.mustChangePassword, location.state, navigate]);

  useEffect(() => {
    if (user?.mustChangePassword) {
      setShowChangePasswordDialog(true);
    }
  }, [user?.mustChangePassword]);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const message = searchParams.get("message");
    if (message === "reset_requested") {
      toast({
        title: "E-mail enviado",
        description: "Verifique sua caixa de entrada para redefinir a senha.",
      });
    }
  }, [location.search, toast]);

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await login(loginState);

      if (result.user?.mustChangePassword) {
        setPendingCredentials({ ...loginState });
        setChangePasswordState({ newPassword: "", confirmPassword: "" });
        setChangePasswordError(null);
        setShowChangePasswordDialog(true);
        toast({
          title: "Defina uma nova senha",
          description: "Geramos uma senha temporaria e enviamos para o seu e-mail. Crie uma nova senha para continuar.",
        });
        return;
      }

      toast({
        title: "Bem-vindo de volta!",
        description: "Login realizado com sucesso.",
      });
      navigate("/");
    } catch (error) {
      console.error("Erro ao realizar login", error);
      const message =
        error instanceof Error ? error.message : "Nao foi possivel entrar. Tente novamente.";
      setErrorMessage(message);
      toast({
        variant: "destructive",
        title: "Erro ao fazer login",
        description: message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await register(registerState);
      toast({
        title: "Conta criada com sucesso!",
        description: "Faca login com suas credenciais para acessar o painel.",
      });
      setRegisterState(DEFAULT_REGISTER_STATE);
      setActiveTab("login");
      setSuccessMessage("Conta criada com sucesso!");
    } catch (error) {
      console.error("Erro ao registrar usuario", error);
      const message =
        error instanceof Error
          ? error.message
          : "Nao foi possivel concluir o cadastro. Tente novamente.";
      const normalizedMessage =
        message?.toLowerCase().includes("conta ja existe") ? "Conta ja existe" : message;
      setErrorMessage(normalizedMessage);
      setSuccessMessage(null);
      toast({
        variant: "destructive",
        title: "Erro ao criar conta",
        description: normalizedMessage,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const onForgotPassword = () => {
    setForgotError(null);
    setForgotSubmitting(false);
    setForgotEmail(loginState.email || registerState.email || "");
    setShowForgotDialog(true);
  };

  const handleForgotPasswordSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = forgotEmail.trim();
    if (!normalizedEmail) {
      setForgotError("Informe um e-mail vlido.");
      return;
    }

    setForgotSubmitting(true);
    setForgotError(null);

    try {
      await forgotPassword(normalizedEmail);
      toast({
        title: "Senha temporaria enviada",
        description: "Verifique sua caixa de e-mail para acessar a senha provisoria.",
      });
      setShowForgotDialog(false);
      setActiveTab("login");
      setSuccessMessage("Enviamos uma senha temporaria para o seu e-mail.");
      setLoginState((prev) => ({ ...prev, email: normalizedEmail }));
    } catch (error) {
      console.error("Erro ao recuperar senha", error);
      const message =
        error instanceof Error
          ? error.message
          : "Nao foi possivel enviar a senha temporaria. Tente novamente.";
      setForgotError(message);
    } finally {
      setForgotSubmitting(false);
    }
  };

  const handleChangePasswordSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!pendingCredentials) {
      setChangePasswordError(
        "Nao foi possivel identificar suas credenciais temporarias. Faca login novamente."
      );
      return;
    }

    const normalizedNewPassword = changePasswordState.newPassword.trim();
    const normalizedConfirmation = changePasswordState.confirmPassword.trim();

    if (normalizedNewPassword.length < 6) {
      setChangePasswordError("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (normalizedNewPassword !== normalizedConfirmation) {
      setChangePasswordError("As senhas informadas no coincidem.");
      return;
    }

    setChangingPassword(true);
    setChangePasswordError(null);

    try {
      await changePassword({
        currentPassword: pendingCredentials.password,
        newPassword: normalizedNewPassword,
      });
      toast({
        title: "Senha atualizada",
        description: "Sua senha foi alterada com sucesso. Continue para o painel.",
      });
      setShowChangePasswordDialog(false);
      setPendingCredentials(null);
      setChangePasswordState({ newPassword: "", confirmPassword: "" });
      setLoginState(DEFAULT_LOGIN_STATE);
      navigate("/");
    } catch (error) {
      console.error("Erro ao atualizar senha", error);
      const message =
        error instanceof Error
          ? error.message
          : "Nao foi possivel atualizar a senha. Tente novamente.";
      setChangePasswordError(message);
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 p-4 text-slate-100">
      <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-2xl backdrop-blur-2xl">
        <div className="grid gap-8 p-8 md:grid-cols-[1.2fr_1fr] md:p-16">
          <div className="space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-medium text-indigo-200">
                <Building2 className="h-4 w-4" /> Timesheet Intelligence
              </span>
              <h1 className="mt-6 text-4xl font-semibold md:text-5xl">Acesse o painel</h1>
              <p className="mt-3 text-sm text-slate-300 md:text-base">
                Gerencie operacoes, acompanhe projetos e mantenha o controle de jornadas em um so
                lugar.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-lg shadow-indigo-900/20">
                <p className="text-sm font-medium text-indigo-200">Visao executiva</p>
                <p className="mt-2 text-sm text-slate-300">
                  Dashboards com indicadores em tempo real e alertas inteligentes.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-lg shadow-indigo-900/20">
                <p className="text-sm font-medium text-indigo-200">Fluxos automatizados</p>
                <p className="mt-2 text-sm text-slate-300">
                  Aprovacoes e notificacoes conectadas ao time de operacoes.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-6 shadow-xl shadow-indigo-900/30 md:p-8">
            <Tabs
              defaultValue="login"
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value as "login" | "register");
                if (value === "register") {
                  setErrorMessage(null);
                  setSuccessMessage(null);
                } else {
                  setErrorMessage(null);
                }
              }}
            >
              <TabsList className="mb-6 grid w-full grid-cols-2 bg-slate-800/60">
                <TabsTrigger value="login">Entrar</TabsTrigger>
                <TabsTrigger value="register">Criar conta</TabsTrigger>
              </TabsList>

              {successMessage && (
                <Alert className="mb-4 border-emerald-500/60 bg-emerald-500/10 text-emerald-200">
                  <AlertDescription>{successMessage}</AlertDescription>
                </Alert>
              )}

              {errorMessage && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{errorMessage}</AlertDescription>
                </Alert>
              )}

              <TabsContent value="login">
                <form className="space-y-4" onSubmit={handleLoginSubmit}>
                  <div className="space-y-2">
                    <label htmlFor="loginEmail" className="text-sm font-medium text-slate-200">
                      E-mail
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-500" />
                      <Input
                        id="loginEmail"
                        type="email"
                        required
                        value={loginState.email}
                        onChange={(event) =>
                          setLoginState((prev) => ({ ...prev, email: event.target.value }))
                        }
                        className="border-slate-700 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-500"
                        placeholder="seu@email.com"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="loginPassword" className="text-sm font-medium text-slate-200">
                      Senha
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-500" />
                      <Input
                        id="loginPassword"
                        type="password"
                        required
                        value={loginState.password}
                        onChange={(event) =>
                          setLoginState((prev) => ({ ...prev, password: event.target.value }))
                        }
                        className="border-slate-700 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-500"
                        placeholder="********"
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Entrar"}
                  </Button>

                  <button
                    type="button"
                    onClick={onForgotPassword}
                    className="w-full text-center text-sm text-indigo-300 hover:text-indigo-200"
                  >
                    Esqueceu sua senha?
                  </button>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form className="space-y-4" onSubmit={handleRegisterSubmit}>
                  <div className="space-y-2">
                    <label htmlFor="registerName" className="text-sm font-medium text-slate-200">
                      Nome completo
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-5 w-5 text-slate-500" />
                      <Input
                        id="registerName"
                        required
                        value={registerState.name}
                        onChange={(event) =>
                          setRegisterState((prev) => ({ ...prev, name: event.target.value }))
                        }
                        className="border-slate-700 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-500"
                        placeholder="Seu nome"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="registerEmail" className="text-sm font-medium text-slate-200">
                      E-mail corporativo
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-500" />
                      <Input
                        id="registerEmail"
                        type="email"
                        required
                        value={registerState.email}
                        onChange={(event) =>
                          setRegisterState((prev) => ({ ...prev, email: event.target.value }))
                        }
                        className="border-slate-700 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-500"
                        placeholder="seu@email.com"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="registerPassword" className="text-sm font-medium text-slate-200">
                      Senha
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-500" />
                      <Input
                        id="registerPassword"
                        type="password"
                        required
                        minLength={6}
                        value={registerState.password}
                        onChange={(event) =>
                          setRegisterState((prev) => ({ ...prev, password: event.target.value }))
                        }
                        className="border-slate-700 bg-slate-900/60 pl-10 text-slate-100 placeholder:text-slate-500"
                        placeholder="********"
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Criar conta"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      <Dialog
        open={showForgotDialog}
        onOpenChange={(open) => {
          if (!open && !forgotSubmitting) {
            setShowForgotDialog(false);
          } else if (open) {
            setShowForgotDialog(true);
          }
        }}
      >
        <DialogContent className="max-w-md space-y-4">
          <DialogHeader>
            <DialogTitle>Recuperar acesso</DialogTitle>
            <DialogDescription>
              Informe o e-mail cadastrado para receber uma senha temporaria e acessar novamente a
              plataforma.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleForgotPasswordSubmit}>
            <div className="space-y-2">
              <label
                htmlFor="forgotEmail"
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                E-mail
              </label>
              <Input
                id="forgotEmail"
                type="email"
                value={forgotEmail}
                onChange={(event) => setForgotEmail(event.target.value)}
                autoComplete="email"
                placeholder="seu@email.com"
                required
              />
            </div>
            {forgotError && (
              <Alert variant="destructive">
                <AlertDescription>{forgotError}</AlertDescription>
              </Alert>
            )}
            <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  if (!forgotSubmitting) {
                    setShowForgotDialog(false);
                  }
                }}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={forgotSubmitting} className="gap-2">
                {forgotSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {forgotSubmitting ? "Enviando..." : "Enviar senha temporaria"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showChangePasswordDialog} onOpenChange={() => {}}>
        <DialogContent className="max-w-md space-y-4">
          <DialogHeader>
            <DialogTitle>Definir nova senha</DialogTitle>
            <DialogDescription>
              Identificamos que voce esta usando uma senha temporaria. Crie uma nova senha para
              continuar.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleChangePasswordSubmit}>
            <div className="space-y-2">
              <label
                htmlFor="newPassword"
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Nova senha
              </label>
              <Input
                id="newPassword"
                type="password"
                value={changePasswordState.newPassword}
                onChange={(event) =>
                  setChangePasswordState((prev) => ({ ...prev, newPassword: event.target.value }))
                }
                minLength={6}
                required
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="confirmNewPassword"
                className="text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Confirmar nova senha
              </label>
              <Input
                id="confirmNewPassword"
                type="password"
                value={changePasswordState.confirmPassword}
                onChange={(event) =>
                  setChangePasswordState((prev) => ({
                    ...prev,
                    confirmPassword: event.target.value,
                  }))
                }
                minLength={6}
                required
              />
            </div>
            {changePasswordError && (
              <Alert variant="destructive">
                <AlertDescription>{changePasswordError}</AlertDescription>
              </Alert>
            )}
            <DialogFooter className="flex justify-end">
              <Button type="submit" disabled={changingPassword} className="gap-2">
                {changingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
                {changingPassword ? "Atualizando..." : "Atualizar senha"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Login;









