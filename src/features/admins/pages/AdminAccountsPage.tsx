import { useCallback, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, CircleCheck, Pencil, Plus, PowerOff, Trash2 } from "lucide-react";
import CursorPagination from "@/components/ui/CursorPagination";
import IconButton from "@/components/ui/IconButton";
import type { DataTableColumn } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import Modal from "@/components/ui/Modal";
import AdminAccountFormModal from "@/features/admins/components/AdminAccountFormModal";
import {
  useAdminAccount,
  useAdminAccounts,
  useCreateAdminAccount,
  useDeleteAdminAccount,
  useSetAdminAccountStatus,
  useUpdateAdminAccount,
} from "@/features/admins/hooks/useAdminAccounts";
import type {
  AdminAccount,
  AdminAccountFormSubmission,
} from "@/features/admins/types";
import { ApiError } from "@/shared/api/client";

const pageSize = 25;

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return "انتهت صلاحية الجلسة. سجّل الدخول مجددًا.";
    if (error.status === 403) return "ليس لديك صلاحية لإدارة حسابات المشرفين.";
    if (error.status === 404) return "حساب المشرف غير موجود.";
    if (error.status === 409) {
      return "تعذّر تنفيذ العملية بسبب تعارض في حالة الحساب.";
    }
    if (error.status === 422) return error.message;
    if (error.status !== undefined && error.status >= 500) {
      return "حدث خطأ في الخادم. حاول مجددًا بعد قليل.";
    }
    return error.message;
  }

  return "تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مجددًا.";
}

export default function AdminAccountsPage() {
  const [cursorStack, setCursorStack] = useState<Array<string | null>>([null]);
  const cursor = cursorStack[cursorStack.length - 1];
  const adminsQuery = useAdminAccounts(cursor, pageSize);
  const createAdmin = useCreateAdminAccount();
  const updateAdmin = useUpdateAdminAccount();
  const deleteAdmin = useDeleteAdminAccount();
  const setAdminStatus = useSetAdminAccountStatus();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [adminToDelete, setAdminToDelete] = useState<AdminAccount | null>(null);
  const [notice, setNotice] = useState("");
  const [isDeletedSectionOpen, setIsDeletedSectionOpen] = useState(false);
  const adminDetailsQuery = useAdminAccount(editingAdminId);

  const allAdmins = adminsQuery.data?.data ?? [];
  const activeAdmins = useMemo(() => allAdmins.filter((a) => a.status !== "DELETED"), [allAdmins]);
  const deletedAdmins = useMemo(() => allAdmins.filter((a) => a.status === "DELETED"), [allAdmins]);

  const closeForm = useCallback(() => {
    if (createAdmin.isPending || updateAdmin.isPending) return;

    setIsFormOpen(false);
    setEditingAdminId(null);
    createAdmin.reset();
    updateAdmin.reset();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createAdmin.isPending, createAdmin.reset, updateAdmin.isPending, updateAdmin.reset]);

  const openCreateForm = useCallback(() => {
    createAdmin.reset();
    updateAdmin.reset();
    setNotice("");
    setEditingAdminId(null);
    setIsFormOpen(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createAdmin.reset, updateAdmin.reset]);

  const openEditForm = useCallback((admin: AdminAccount) => {
    createAdmin.reset();
    updateAdmin.reset();
    setNotice("");
    setEditingAdminId(admin.id);
    setIsFormOpen(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createAdmin.reset, updateAdmin.reset]);

  const handleFormSubmit = useCallback((submission: AdminAccountFormSubmission) => {
    if (submission.mode === "create") {
      createAdmin.mutate(submission.input, {
        onSuccess: () => {
          setIsFormOpen(false);
          createAdmin.reset();
          setNotice("تم إنشاء حساب المشرف، وأُرسل طلب التحقق.");
        },
      });
      return;
    }

    if (!editingAdminId) return;

    updateAdmin.mutate(
      { adminId: editingAdminId, input: submission.input },
      {
        onSuccess: () => {
          setIsFormOpen(false);
          setEditingAdminId(null);
          updateAdmin.reset();
          setNotice("تم تحديث بيانات المشرف.");
        },
      },
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingAdminId, createAdmin.mutate, createAdmin.reset, updateAdmin.mutate, updateAdmin.reset]);

  const closeDeleteModal = useCallback(() => {
    if (deleteAdmin.isPending) return;

    setAdminToDelete(null);
    deleteAdmin.reset();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deleteAdmin.isPending, deleteAdmin.reset]);

  const handleDelete = useCallback(() => {
    if (!adminToDelete) return;

    deleteAdmin.mutate(adminToDelete.id, {
      onSuccess: () => {
        setAdminToDelete(null);
        deleteAdmin.reset();
        setNotice("تم حذف حساب المشرف وإبطال جلساته.");
      },
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminToDelete, deleteAdmin.mutate, deleteAdmin.reset]);

  const handleStatusChange = useCallback((admin: AdminAccount) => {
    if (admin.status === "DELETED") return;

    const status = admin.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setNotice("");
    setAdminStatus.mutate({ adminId: admin.id, status });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setAdminStatus.mutate]);

  const columns: DataTableColumn<AdminAccount>[] = useMemo(() => [
    {
      key: "name",
      header: "الاسم الكامل",
      render: (admin) => <span className="font-medium">{admin.fullName}</span>,
    },
    {
      key: "phone",
      header: "رقم الهاتف",
      render: (admin) => (
        <span dir="ltr" className="inline-block text-text-secondary">
          {admin.phone}
        </span>
      ),
    },
    {
      key: "status",
      header: "الحالة",
      render: (admin) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            admin.status === "ACTIVE"
              ? "bg-success-soft text-success"
              : "bg-warning-soft text-warning"
          }`}
        >
          {admin.status === "ACTIVE" ? "نشط" : "موقوف"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "الإجراءات",
      className: "whitespace-nowrap",
      render: (admin) => (
        <div className="flex items-center justify-center gap-1">
          <IconButton
            type="button"
            onClick={() => openEditForm(admin)}
            ariaLabel={`تعديل ${admin.fullName}`}
            title="تعديل"
            variant="edit"
            icon={<Pencil size={17} aria-hidden="true" />}
          />
          <IconButton
            type="button"
            onClick={() => {
              deleteAdmin.reset();
              setAdminToDelete(admin);
            }}
            ariaLabel={`حذف ${admin.fullName}`}
            title="حذف"
            variant="danger"
            icon={<Trash2 size={17} aria-hidden="true" />}
          />
          <IconButton
            type="button"
            onClick={() => handleStatusChange(admin)}
            disabled={setAdminStatus.isPending}
            ariaLabel={
              admin.status === "ACTIVE"
                ? `إيقاف ${admin.fullName}`
                : `تفعيل ${admin.fullName}`
            }
            title={admin.status === "ACTIVE" ? "إيقاف" : "تفعيل"}
            variant={admin.status === "ACTIVE" ? "danger" : "accept"}
            icon={
              admin.status === "ACTIVE"
                ? <PowerOff size={17} aria-hidden="true" />
                : <CircleCheck size={17} aria-hidden="true" />
            }
          />
        </div>
      ),
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [openEditForm, handleStatusChange, deleteAdmin.reset, setAdminToDelete, setAdminStatus.isPending]);

  const deletedColumns: DataTableColumn<AdminAccount>[] = useMemo(() => [
    {
      key: "name",
      header: "الاسم الكامل",
      render: (admin) => <span className="font-medium">{admin.fullName}</span>,
    },
    {
      key: "phone",
      header: "رقم الهاتف",
      render: (admin) => (
        <span dir="ltr" className="inline-block text-text-secondary">
          {admin.phone}
        </span>
      ),
    },
    {
      key: "actions",
      header: "الإجراءات",
      render: () => <span className="text-text-secondary">—</span>,
    },
  ], []);

  const getAdminRowKey = useCallback((admin: AdminAccount) => admin.id, []);

  if (
    adminsQuery.error instanceof ApiError &&
    adminsQuery.error.status === 403
  ) {
    return (
      <section className="space-y-4">
        <h1>إدارة المشرفين</h1>
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getErrorMessage(adminsQuery.error)}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>إدارة المشرفين</h1>
          <p className="mt-1 text-text-secondary">
            إدارة حسابات مسؤولي المنصة وصلاحية الوصول
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <Plus size={18} aria-hidden="true" />
          إضافة مشرف
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-secondary"
        >
          {notice}
        </div>
      )}

      {adminsQuery.isError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getErrorMessage(adminsQuery.error)}
          <button
            type="button"
            onClick={() => void adminsQuery.refetch()}
            className="ms-3 font-semibold underline underline-offset-2"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {setAdminStatus.error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getErrorMessage(setAdminStatus.error)}
          <button
            type="button"
            onClick={() => setAdminStatus.reset()}
            className="ms-3 font-semibold underline underline-offset-2"
          >
            إخفاء
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={activeAdmins}
        getRowKey={getAdminRowKey}
        isLoading={adminsQuery.isLoading}
        emptyMessage="لا توجد حسابات مشرفين لعرضها."
      />

      <CursorPagination
        currentPage={cursorStack.length}
        hasPreviousPage={cursorStack.length > 1}
        hasNextPage={Boolean(
          adminsQuery.data?.meta?.hasMore &&
            adminsQuery.data.meta.nextCursor,
        )}
        isLoading={adminsQuery.isFetching}
        onPreviousPage={() =>
          setCursorStack((current) => current.slice(0, -1))
        }
        onNextPage={() => {
          const nextCursor = adminsQuery.data?.meta?.nextCursor;
          if (nextCursor) {
            setCursorStack((current) => [...current, nextCursor]);
          }
        }}
      />

      {deletedAdmins.length > 0 && (
        <div className="rounded-2xl border border-border bg-surface shadow-lg shadow-black/5 overflow-hidden">
          <button
            type="button"
            onClick={() => setIsDeletedSectionOpen((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-text-secondary transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            aria-expanded={isDeletedSectionOpen}
          >
            <span className="flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-danger-soft text-xs font-bold text-danger">
                {deletedAdmins.length}
              </span>
              الحسابات المحذوفة
            </span>
            {isDeletedSectionOpen
              ? <ChevronUp size={16} aria-hidden="true" />
              : <ChevronDown size={16} aria-hidden="true" />
            }
          </button>

          {isDeletedSectionOpen && (
            <div className="border-t border-border">
              <DataTable
                columns={deletedColumns}
                rows={deletedAdmins}
                getRowKey={getAdminRowKey}
                isLoading={false}
                emptyMessage=""
              />
            </div>
          )}
        </div>
      )}

      {isFormOpen && (
        <AdminAccountFormModal
          isOpen={isFormOpen}
          mode={editingAdminId ? "edit" : "create"}
          admin={adminDetailsQuery.data}
          isLoadingAdmin={Boolean(editingAdminId) && adminDetailsQuery.isLoading}
          loadErrorMessage={
            adminDetailsQuery.error
              ? getErrorMessage(adminDetailsQuery.error)
              : undefined
          }
          isSubmitting={createAdmin.isPending || updateAdmin.isPending}
          errorMessage={
            createAdmin.error
              ? getErrorMessage(createAdmin.error)
              : updateAdmin.error
                ? getErrorMessage(updateAdmin.error)
                : undefined
          }
          onClose={closeForm}
          onSubmit={handleFormSubmit}
        />
      )}

      {Boolean(adminToDelete) && (
        <Modal
          isOpen={Boolean(adminToDelete)}
          title="تأكيد حذف المشرف"
          onClose={closeDeleteModal}
        >
          <div className="space-y-5">
            <p className="text-text-secondary">
              هل تريد حذف حساب{" "}
              <span className="font-semibold text-text-primary">
                {adminToDelete?.fullName}
              </span>
              ؟ سيُحذف الحساب حذفًا غير نهائيًا، وستُبطل جلساته.
            </p>
            {deleteAdmin.error && (
              <p
                role="alert"
                className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
              >
                {getErrorMessage(deleteAdmin.error)}
              </p>
            )}
            <div className="flex justify-end gap-3 border-t border-border pt-5">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleteAdmin.isPending}
                className="rounded-lg border border-border px-4 py-2.5 font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteAdmin.isPending}
                className="rounded-lg bg-danger px-4 py-2.5 font-semibold text-white transition hover:bg-danger/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteAdmin.isPending ? "جارٍ الحذف..." : "حذف المشرف"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
