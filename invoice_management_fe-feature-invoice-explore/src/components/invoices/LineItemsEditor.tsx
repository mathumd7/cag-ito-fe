import React from 'react';
import { InvoiceLineItem } from '../../types';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../common/Button';
import { formatCurrency } from '../../utils/formatters';

interface LineItemsEditorProps {
  lineItems: InvoiceLineItem[];
  currency: string;
  onChange: (updatedItems: InvoiceLineItem[]) => void;
  readOnly?: boolean;
}

export const LineItemsEditor: React.FC<LineItemsEditorProps> = ({
  lineItems,
  currency,
  onChange,
  readOnly = false,
}) => {
  const handleItemChange = (
    index: number,
    field: keyof InvoiceLineItem,
    value: string | number
  ) => {
    const updated = [...lineItems];
    const currentItem = { ...updated[index] };

    if (field === 'quantity' || field === 'unitPrice') {
      const numVal = Math.max(0, parseFloat(String(value)) || 0);
      (currentItem as any)[field] = numVal;
      // Auto-calculate row amount
      currentItem.amount = Math.round(currentItem.quantity * currentItem.unitPrice * 100) / 100;
    } else {
      (currentItem as any)[field] = value;
    }

    updated[index] = currentItem;
    onChange(updated);
  };

  const handleAddItem = () => {
    const newItem: InvoiceLineItem = {
      id: `li-new-${Date.now()}`,
      description: 'New SKU Item',
      grade: 'Standard',
      quantity: 1,
      unit: 'pcs',
      unitPrice: 100,
      amount: 100,
      confidence: 1.0,
    };
    onChange([...lineItems, newItem]);
  };

  const handleDeleteItem = (index: number) => {
    const updated = lineItems.filter((_, idx) => idx !== index);
    onChange(updated);
  };

  if (lineItems.length === 0) {
    return (
      <div className="border border-dashed border-slate-200 rounded-lg p-6 text-center bg-slate-50">
        <p className="text-sm font-medium text-slate-600">No line items detected</p>
        <p className="text-xs text-slate-400 mt-1">This document does not contain itemized line details.</p>
        {!readOnly && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddItem}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            className="mt-3 text-xs"
          >
            Add Line Item Manually
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs">
              <th className="py-2.5 px-3">Description</th>
              <th className="py-2.5 px-3">Grade / Spec</th>
              <th className="py-2.5 px-3 w-20 text-right">Qty</th>
              <th className="py-2.5 px-3 w-24">Unit</th>
              <th className="py-2.5 px-3 w-28 text-right">Unit Price</th>
              <th className="py-2.5 px-3 w-32 text-right">Amount</th>
              {!readOnly && <th className="py-2.5 px-2 w-10 text-center"></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {lineItems.map((item, idx) => (
              <tr key={item.id || idx} className="hover:bg-slate-50/50">
                {/* Description */}
                <td className="p-2">
                  {readOnly ? (
                    <span className="font-medium text-slate-800">{item.description}</span>
                  ) : (
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded focus:ring-1 focus:ring-brand-500 focus:border-brand-500"
                    />
                  )}
                </td>

                {/* Grade / Spec */}
                <td className="p-2">
                  {readOnly ? (
                    <span className="text-slate-600">{item.grade || '-'}</span>
                  ) : (
                    <input
                      type="text"
                      value={item.grade || ''}
                      onChange={(e) => handleItemChange(idx, 'grade', e.target.value)}
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded focus:ring-1 focus:ring-brand-500 focus:border-brand-500"
                      placeholder="e.g. Grade 500"
                    />
                  )}
                </td>

                {/* Qty */}
                <td className="p-2 text-right">
                  {readOnly ? (
                    <span className="font-mono text-slate-800">{item.quantity}</span>
                  ) : (
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                      className="w-full px-2 py-1 text-xs font-mono text-right border border-slate-200 rounded focus:ring-1 focus:ring-brand-500 focus:border-brand-500"
                    />
                  )}
                </td>

                {/* Unit */}
                <td className="p-2">
                  {readOnly ? (
                    <span className="text-slate-600">{item.unit}</span>
                  ) : (
                    <input
                      type="text"
                      value={item.unit}
                      onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded focus:ring-1 focus:ring-brand-500 focus:border-brand-500"
                    />
                  )}
                </td>

                {/* Unit Price */}
                <td className="p-2 text-right">
                  {readOnly ? (
                    <span className="font-mono text-slate-800">{formatCurrency(item.unitPrice, currency)}</span>
                  ) : (
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                      className="w-full px-2 py-1 text-xs font-mono text-right border border-slate-200 rounded focus:ring-1 focus:ring-brand-500 focus:border-brand-500"
                    />
                  )}
                </td>

                {/* Calculated Amount */}
                <td className="p-2 text-right font-mono font-bold text-slate-900">
                  {formatCurrency(item.amount, currency)}
                </td>

                {/* Actions */}
                {!readOnly && (
                  <td className="p-2 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(idx)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                      title="Remove Line Item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!readOnly && (
        <div className="flex justify-start">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={handleAddItem}
          >
            Add Line Item
          </Button>
        </div>
      )}
    </div>
  );
};
