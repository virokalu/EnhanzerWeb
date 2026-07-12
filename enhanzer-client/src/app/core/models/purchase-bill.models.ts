export interface BillItem {
    item: string;
    batch: string;
    standardCost: number;
    standardPrice: number;
    qty: number;
    freeQty: number;
    discount: number;
    totalCost: number;
    totalSelling: number;
}