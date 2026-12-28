import * as React from "react";
export type Status = "In Stock" | "Paid" | "Active" | "Pending" | "Low Stock" | "Out of Stock" | "Suspended" | "Top Seller" | "Flash Sale";
export type Tone = "neutral" | "success" | "warning" | "danger" | "accent";
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger"; size?: "sm" | "md" | "lg";
  /** Shows a spinner and ignores clicks. */ loading?: boolean; icon?: string; fullWidth?: boolean;
}
export interface BadgeProps { status?: Status; tone?: Tone; children?: React.ReactNode; }
export interface StarRatingProps { value: number; count: number; locale?: string; }
export interface ProductCardProps {
  title: string; price: number; image?: string; imageAlt?: string; category?: string; rating?: number; reviews?: number;
  /** Shown struck through when higher than price. */ compareAt?: number;
  stock?: "In Stock" | "Low Stock" | "Out of Stock"; badge?: "Top Seller" | "Flash Sale"; href?: string;
  action?: "cart" | "quickview"; ratio?: "1:1" | "4:3"; density?: "compact" | "comfortable"; adding?: boolean;
  /** ISO 4217 code. Default USD. */ currency?: string; /** Default en-US. */ locale?: string;
  onAddToCart?: () => void; onQuickView?: () => void;
}
export interface FilterPillProps { label: string; count?: number; active?: boolean; defaultActive?: boolean; onChange?: (active: boolean) => void; locale?: string; }
export interface PriceRangeProps { min?: number; max: number; step?: number; value?: [number, number]; onChange?: (value: [number, number]) => void; currency?: string; locale?: string; }
export interface FilterOption { value: string; label: string; count?: number; }
/** Checked options by group id, plus price. */
export type FilterValue = { price?: [number, number] } & { [groupId: string]: any };
export interface FilterSidebarProps {
  title?: string; groups: { id: string; label: string; options: FilterOption[] }[];
  price?: { min?: number; max: number; step?: number; label?: string };
  value?: FilterValue; defaultValue?: FilterValue; onChange?: (value: FilterValue) => void; currency?: string; locale?: string;
}
export interface Column<Row> { key: keyof Row & string; label: string; numeric?: boolean; sortable?: boolean; render?: (row: Row) => React.ReactNode; }
export interface RowAction<Row> { id: string; label: string; danger?: boolean; when?: (row: Row) => boolean; }
export interface DataTableProps<Row = any> {
  caption: string; columns: Column<Row>[]; rows: Row[]; rowKey?: string; pageSize?: number; searchLabel?: string; emptyText?: string;
  filters?: { key: string; label: string; options: string[]; allLabel?: string }[];
  actions?: RowAction<Row>[]; onAction?: (actionId: string, row: Row) => void; defaultSort?: { key: string; dir: "asc" | "desc" };
}
export interface KpiCardProps { title: string; value: string; icon?: string; /** Percent, such as 12.4. */ trend?: number; goodWhen?: "up" | "down"; note?: string; }
interface FieldBase { label: string; hint?: string; error?: string; optional?: boolean; }
export interface TextFieldProps extends FieldBase, Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix"> { prefix?: string; multiline?: boolean; }
export interface SelectFieldProps extends FieldBase, React.SelectHTMLAttributes<HTMLSelectElement> { options: { value: string; label: string }[]; placeholderOption?: string; }
export interface DropImage { id: string; name: string; url: string; file?: File; }
export interface ImageDropzoneProps { label?: string; value?: DropImage[]; defaultValue?: DropImage[]; onChange?: (images: DropImage[]) => void; maxFiles?: number; maxSizeMB?: number; accept?: string[]; }
export interface ConfirmModalProps { open?: boolean; title: string; children?: React.ReactNode; confirmLabel?: string; cancelLabel?: string; tone?: "danger" | "primary"; loading?: boolean; inline?: boolean; onConfirm?: () => void; onCancel?: () => void; }
export const Button: React.FC<ButtonProps>; export const Badge: React.FC<BadgeProps>; export const StarRating: React.FC<StarRatingProps>;
export const ProductCard: React.FC<ProductCardProps>; export const FilterPill: React.FC<FilterPillProps>; export const PriceRange: React.FC<PriceRangeProps>;
export const FilterSidebar: React.FC<FilterSidebarProps>; export const DataTable: React.FC<DataTableProps>; export const KpiCard: React.FC<KpiCardProps>;
export const TextField: React.FC<TextFieldProps>; export const SelectField: React.FC<SelectFieldProps>; export const ImageDropzone: React.FC<ImageDropzoneProps>;
export const ConfirmModal: React.FC<ConfirmModalProps>; export const Icon: React.FC<{ name: string }>;
export function formatMoney(value: number, currency?: string, locale?: string): string;
