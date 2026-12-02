import React, { useMemo, useState } from "react";
import ConfirmActionModal from "./ConfirmActionModal";

const EMPTY_FORM = {
    price: "",
    effectiveDate: new Date().toISOString().split("T")[0],
    notes: "",
};

function getEffectivePriceEntry(entries = []) {
    const today = new Date().toISOString().split("T")[0];
    const eligible = [...entries]
        .filter((item) => item.effectiveDate && item.effectiveDate <= today)
        .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate));

    return eligible[0] || null;
}

export default function PriceHistoryModal({
                                              isOpen,
                                              product,
                                              onClose,
                                              onSaveHistory,
                                          }) {
    const [form, setForm] = useState(EMPTY_FORM);
    const [editingId, setEditingId] = useState(null);
    const [pendingDelete, setPendingDelete] = useState(null);
    const [errorMsg, setErrorMsg] = useState("");

    const history = useMemo(() => {
        const list = Array.isArray(product?.priceHistory) ? product.priceHistory : [];
        return [...list].sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate));
    }, [product]);

    if (!isOpen || !product) return null;

    const activeEntry = getEffectivePriceEntry(history);
    const displayedCurrentPrice = activeEntry ? activeEntry.price : product.unit_price ?? product.price ?? 0;

    const resetForm = () => {
        setForm({
            price: "",
            effectiveDate: new Date().toISOString().split("T")[0],
            notes: "",
        });
        setEditingId(null);
        setErrorMsg("");
    };

    const handleEditClick = (entry) => {
        setEditingId(entry.id);
        setForm({
            price: String(entry.price),
            effectiveDate: entry.effectiveDate,
            notes: entry.notes || "",
        });
        setErrorMsg("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const numericPrice = Number(form.price);

        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            setErrorMsg("Maglagay ng valid na presyong mas mataas sa 0.");
            return;
        }
        if (!form.effectiveDate) {
            setErrorMsg("Piliin ang effective date.");
            return;
        }

        const updatedList = editingId
            ? history.map((item) =>
                item.id === editingId
                    ? {
                        ...item,
                        price: numericPrice,
                        effectiveDate: form.effectiveDate,
                        notes: form.notes.trim(),
                        updatedAt: new Date().toISOString(),
                    }
                    : item
            )
            : [
                ...history,
                {
                    id: `PH-${Date.now()}`,
                    price: numericPrice,
                    effectiveDate: form.effectiveDate,
                    notes: form.notes.trim(),
                    updatedAt: new Date().toISOString(),
                },
            ];

        const sorted = [...updatedList].sort((a, b) =>
            b.effectiveDate.localeCompare(a.effectiveDate)
        );
        const nextActive = getEffectivePriceEntry(sorted);
        const nextProductPrice = nextActive ? nextActive.price : numericPrice;

        try {
            await fetch(`/api/products/${product.id}/price-history`, {
                method: editingId ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    entryId: editingId || undefined,
                    price: numericPrice,
                    effectiveDate: form.effectiveDate,
                    notes: form.notes.trim(),
                }),
            });
        } catch {
            // Safe fallback while DB/backend endpoints are not yet merged
        }

        onSaveHistory(product.id, sorted, nextProductPrice);
        resetForm();
    };

    const handleConfirmDelete = async () => {
        if (!pendingDelete) return;

        const remaining = history.filter((item) => item.id !== pendingDelete.id);
        const sorted = [...remaining].sort((a, b) =>
            b.effectiveDate.localeCompare(a.effectiveDate)
        );
        const nextActive = getEffectivePriceEntry(sorted);
        const nextProductPrice =
            nextActive?.price ?? product.unit_price ?? product.price ?? 0;

        try {
            await fetch(
                `/api/products/${product.id}/price-history/${pendingDelete.id}`,
                { method: "DELETE" }
            );
        } catch {
            // Safe fallback while DB/backend endpoints are not yet merged
        }

        onSaveHistory(product.id, sorted, nextProductPrice);
        if (editingId === pendingDelete.id) {
            resetForm();
        }
        setPendingDelete(null);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
                <div className="flex items-start justify-between border-b pb-3">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Price History — {product.name || product.id}
                        </h2>
                        <p className="text-sm text-gray-500">
                            Current Active Price:{" "}
                            <span className="font-semibold text-gray-800">
                ₱{Number(displayedCurrentPrice).toFixed(2)}
              </span>
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            resetForm();
                            onClose();
                        }}
                        className="text-sm text-gray-500 hover:text-gray-800"
                    >
                        Close
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-700">
                            Price (₱)
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={form.price}
                            onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                            placeholder="0.00"
                            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-700">
                            Effective Date
                        </label>
                        <input
                            type="date"
                            value={form.effectiveDate}
                            onChange={(e) =>
                                setForm((prev) => ({ ...prev, effectiveDate: e.target.value }))
                            }
                            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-700">
                            Notes (Optional)
                        </label>
                        <input
                            type="text"
                            value={form.notes}
                            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                            placeholder="e.g., Price adjustment"
                            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                        />
                    </div>

                    {errorMsg && (
                        <p className="col-span-full text-xs text-red-600">{errorMsg}</p>
                    )}

                    <div className="col-span-full flex justify-end gap-2">
                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="rounded-lg border px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                            >
                                Cancel Edit
                            </button>
                        )}
                        <button
                            type="submit"
                            className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                        >
                            {editingId ? "Update Price Entry" : "Add Price Entry"}
                        </button>
                    </div>
                </form>

                <div className="mt-5 max-h-64 overflow-y-auto border-t pt-3">
                    {history.length === 0 ? (
                        <p className="py-6 text-center text-sm text-gray-500">
                            Wala pang price history entries para sa produktong ito.
                        </p>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead>
                            <tr className="border-b text-xs text-gray-500">
                                <th className="py-2">Effective Date</th>
                                <th className="py-2">Price</th>
                                <th className="py-2">Notes</th>
                                <th className="py-2 text-right">Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {history.map((entry) => {
                                const isActive = activeEntry?.id === entry.id;
                                return (
                                    <tr key={entry.id} className="border-b last:border-b-0">
                                        <td className="py-2">
                                            {entry.effectiveDate}{" "}
                                            {isActive && (
                                                <span className="ml-1 rounded bg-green-100 px-1.5 py-0.5 text-[11px] font-medium text-green-700">
                            Active
                          </span>
                                            )}
                                        </td>
                                        <td className="py-2 font-medium">
                                            ₱{Number(entry.price).toFixed(2)}
                                        </td>
                                        <td className="py-2 text-gray-600">{entry.notes || "—"}</td>
                                        <td className="py-2 text-right">
                                            <button
                                                type="button"
                                                onClick={() => handleEditClick(entry)}
                                                className="mr-2 text-xs font-medium text-blue-600 hover:underline"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPendingDelete(entry)}
                                                className="text-xs font-medium text-red-600 hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    )}
                </div>

                <ConfirmActionModal
                    isOpen={Boolean(pendingDelete)}
                    title="Delete Price History Entry"
                    message={
                        pendingDelete
                            ? `Sigurado ka bang gusto mong burahin ang price na ₱${Number(
                                pendingDelete.price
                            ).toFixed(2)} (Effective: ${pendingDelete.effectiveDate})?`
                            : ""
                    }
                    confirmLabel="Delete"
                    onCancel={() => setPendingDelete(null)}
                    onConfirm={handleConfirmDelete}
                />
            </div>
        </div>
    );
}