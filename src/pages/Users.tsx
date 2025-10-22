import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useAccessControl } from "@/context/access-control-context";
import UserForm from "@/components/users/UserForm";
import { SystemUser } from "@/types/users";
import { usePermission } from "@/hooks/usePermission";
import Forbidden from "@/components/auth/Forbidden";

const USERS_STORAGE_KEY = "tempEmployees";

const readUsersFromStorage = (): SystemUser[] => {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SystemUser[]) : [];
  } catch (error) {
    console.error("Erro ao ler usuarios do storage:", error);
    return [];
  }
};

const formatDate = (value?: string) => {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }
  return parsed.toLocaleDateString("pt-BR");
};

const Users = () => {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const { toast } = useToast();
  const { getRoleLabel } = useAccessControl();
  const { isAllowed: canViewUsers, hasPermission, isMaster } = usePermission("users.list");
  const canManageUsers =
    isMaster ||
    hasPermission("users.create") ||
    hasPermission("users.update") ||
    hasPermission("users.delete");

  const fetchUsers = useCallback(async () => {
    try {
      const storedUsers = readUsersFromStorage();
      setUsers(storedUsers);
    } catch (error: unknown) {
      console.error("Erro ao carregar usuarios:", error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar usuarios",
        description: error instanceof Error ? error.message : String(error),
      });
    }
  }, [toast]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const orderedUsers = useMemo(
    () =>
      [...users].sort((a, b) =>
        a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" })
      ),
    [users]
  );

  if (!canViewUsers && !isMaster) {
    return <Forbidden />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/70 bg-white/95 p-6 shadow-sm shadow-slate-900/5 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-black/30 md:flex-row md:items-center">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Cadastro de Usuarios</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Acompanhe os usuarios master do tenant e atualize seus acessos quando necessario.
          </p>
        </div>
        {canManageUsers && (
          <Button
            type="button"
            className="ml-auto flex items-center gap-2 md:ml-0"
            onClick={() => {
              setEditingUser(null);
              setShowForm(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Novo Usuario
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white/95 shadow-sm shadow-slate-900/5 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-black/30">
        <Table>
          <TableHeader className="bg-slate-50/80 dark:bg-slate-900/60">
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="hidden lg:table-cell">Perfil</TableHead>
              <TableHead className="hidden md:table-cell">Status</TableHead>
              <TableHead className="hidden md:table-cell">Admissao</TableHead>
              <TableHead className="w-[120px] text-right">Acao</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orderedUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-slate-500">
                  Nenhum usuario cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              orderedUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium text-slate-700 dark:text-slate-200">
                    {user.name}
                  </TableCell>
                  <TableCell className="text-slate-600 dark:text-slate-300">
                    {user.email}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <Badge variant="outline" className="border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300">
                      {getRoleLabel(user.accessRole) ?? "Perfil indefinido"}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge
                      variant={user.status === "active" ? "secondary" : "outline"}
                      className={
                        user.status === "active"
                          ? "border-transparent bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300"
                          : "border-slate-300 text-slate-500 dark:border-slate-700 dark:text-slate-400"
                      }
                    >
                      {user.status === "active" ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-slate-600 dark:text-slate-300">
                    {formatDate(user.hire_date)}
                  </TableCell>
                  <TableCell className="text-right">
                    {canManageUsers ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-slate-600 hover:text-accent dark:text-slate-300"
                        onClick={() => {
                          setEditingUser(user);
                          setShowForm(true);
                        }}
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </Button>
                    ) : (
                      <span className="text-sm text-slate-500 dark:text-slate-400">Sem permissao</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {showForm && canManageUsers && (
        <UserForm
          onClose={() => {
            setShowForm(false);
            setEditingUser(null);
          }}
          editingUser={editingUser}
          onSuccess={fetchUsers}
        />
      )}
    </div>
  );
};

export default Users;
