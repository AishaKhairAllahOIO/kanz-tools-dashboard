import { useState } from "react";
import { Pencil, Plus, Power, Trash2 } from "lucide-react";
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
  const adminDetailsQuery = useAdminAccount(editingAdminId);

  const closeForm = () => {
    if (createAdmin.isPending || updateAdmin.isPending) return;

    setIsFormOpen(false);
    setEditingAdminId(null);
    createAdmin.reset();
    updateAdmin.reset();
  };

  const openCreateForm = () => {
    createAdmin.reset();
    updateAdmin.reset();
    setNotice("");
    setEditingAdminId(null);
    setIsFormOpen(true);
  };

  const openEditForm = (admin: AdminAccount) => {
    createAdmin.reset();
    updateAdmin.reset();
    setNotice("");
    setEditingAdminId(admin.id);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (submission: AdminAccountFormSubmission) => {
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
  };

  const closeDeleteModal = () => {
    if (deleteAdmin.isPending) return;

    setAdminToDelete(null);
    deleteAdmin.reset();
  };

  const handleDelete = () => {
    if (!adminToDelete) return;

    deleteAdmin.mutate(adminToDelete.id, {
      onSuccess: () => {
        setAdminToDelete(null);
        deleteAdmin.reset();
        setNotice("تم حذف حساب المشرف وإبطال جلساته.");
      },
    });
  };

  const handleStatusChange = (admin: AdminAccount) => {
    if (admin.status === "DELETED") return;

    const status = admin.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setNotice("");
    setAdminStatus.mutate({ adminId: admin.id, status });
  };

  const columns: DataTableColumn<AdminAccount>[] = [
    {
      key: "name",
      header: "الاسم الكامل",
      render: (admin) => <span className="font-medium">{admin.fullName}</span>,
    },
    {
      key: "phone",
      header: "رقم الهاتف",
      render: (admin) => (
        <span dir="ltr" className="inline-block text-start text-text-secondary">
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
              : admin.status === "SUSPENDED"
                ? "bg-warning-soft text-warning"
                : "bg-danger-soft text-danger"
          }`}
        >
          {admin.status === "ACTIVE"
            ? "نشط"
            : admin.status === "SUSPENDED"
              ? "موقوف"
              : "محذوف"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "الإجراءات",
      className: "whitespace-nowrap",
      render: (admin) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEditForm(admin)}
            aria-label={`تعديل ${admin.fullName}`}
            title="تعديل"
            className="rounded-lg p-2 text-text-secondary transition hover:bg-surface-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Pencil size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              deleteAdmin.reset();
              setAdminToDelete(admin);
            }}
            aria-label={`حذف ${admin.fullName}`}
            title="حذف"
            className="rounded-lg p-2 text-text-secondary transition hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
          >
            <Trash2 size={17} aria-hidden="true" />
          </button>
          {admin.status !== "DELETED" && (
            <button
              type="button"
              onClick={() => handleStatusChange(admin)}
              disabled={setAdminStatus.isPending}
              aria-label={
                admin.status === "ACTIVE"
                  ? `إيقاف ${admin.fullName}`
                  : `تفعيل ${admin.fullName}`
              }
              title={admin.status === "ACTIVE" ? "إيقاف" : "تفعيل"}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-sm text-text-secondary transition hover:bg-surface-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Power size={16} aria-hidden="true" />
              {admin.status === "ACTIVE" ? "إيقاف" : "تفعيل"}
            </button>
          )}
        </div>
      ),
    },
  ];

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
        rows={adminsQuery.data?.data ?? []}
        getRowKey={(admin) => admin.id}
        isLoading={adminsQuery.isLoading}
        emptyMessage="لا توجد حسابات مشرفين لعرضها."
      />

      {adminsQuery.data?.meta && (
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-text-secondary">
            الصفحة {cursorStack.length}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCursorStack((current) => current.slice(0, -1))}
              disabled={cursorStack.length <= 1 || adminsQuery.isFetching}
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              السابق
            </button>
            <button
              type="button"
              onClick={() => {
                const nextCursor = adminsQuery.data?.meta?.nextCursor;
                if (nextCursor) {
                  setCursorStack((current) => [...current, nextCursor]);
                }
              }}
              disabled={
                !adminsQuery.data.meta.hasMore || adminsQuery.isFetching
              }
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              التالي
            </button>
          </div>
        </div>
      )}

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
    </section>
  );
}
