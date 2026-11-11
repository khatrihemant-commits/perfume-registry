"""Explicit, opt-in supplier column mapping. No header or stock-status guessing."""
from decimal import Decimal, InvalidOperation


def availability_from_supplier(value, field_format):
    if field_format not in ("quantity", "boolean"):
        raise ValueError("SUPPLIER_STOCK_FORMAT must be quantity or boolean")
    text = str("" if value is None else value).strip().lower()
    if not text:
        return "unknown"
    if field_format == "boolean":
        if text in ("true", "1", "yes"):
            return "in_stock"
        if text in ("false", "0", "no"):
            return "out_of_stock"
        raise ValueError("Unrecognized supplier stock boolean")
    try:
        amount = Decimal(text)
    except InvalidOperation as exc:
        raise ValueError("Supplier stock quantity is not numeric") from exc
    if not amount.is_finite() or amount < 0 or amount != amount.to_integral_value():
        raise ValueError("Supplier stock quantity must be a finite nonnegative integer")
    return "in_stock" if amount > 0 else "out_of_stock"
