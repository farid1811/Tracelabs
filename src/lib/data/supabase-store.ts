import type { SupabaseClient } from "@supabase/supabase-js";
import type { Row, Store } from "./store";
import type { TableName } from "./types";

/** Store Supabase: filter business_id eksplisit + RLS di database sebagai lapisan kedua. */
export class SupabaseStore implements Store {
  constructor(readonly businessId: string, private sb: SupabaseClient) {}

  private check<T>(res: { data: T | null; error: { message: string } | null }): T {
    if (res.error) throw new Error(res.error.message);
    return res.data as T;
  }
  async list<K extends TableName>(table: K, where: Partial<Row<K>> = {}) {
    const res = await this.sb.from(table).select("*").eq("business_id", this.businessId).match(where);
    return this.check(res) as Row<K>[];
  }
  async get<K extends TableName>(table: K, id: string) {
    const res = await this.sb.from(table).select("*").eq("business_id", this.businessId).eq("id", id).maybeSingle();
    return this.check(res) as Row<K> | null;
  }
  async insert<K extends TableName>(table: K, row: Partial<Row<K>>) {
    const res = await this.sb.from(table).insert({ ...row, business_id: this.businessId }).select().single();
    return this.check(res) as Row<K>;
  }
  async update<K extends TableName>(table: K, id: string, patch: Partial<Row<K>>) {
    const res = await this.sb
      .from(table)
      .update(patch as never)
      .eq("business_id", this.businessId)
      .eq("id", id)
      .select()
      .single();
    return this.check(res) as Row<K>;
  }
  async remove(table: TableName, id: string) {
    this.check(await this.sb.from(table).delete().eq("business_id", this.businessId).eq("id", id));
  }
}
