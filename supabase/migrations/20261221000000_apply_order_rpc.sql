-- Sprint 7: simpan order secara atomik dalam satu transaksi Postgres.
-- Perhitungan (total, HPP, potong stok/resep, poin) tetap di server Next (src/lib/data/orders.ts) dan
-- divalidasi di sana; fungsi ini hanya menulis semuanya sekaligus: gagal di satu langkah = tidak ada yang tersimpan.
-- SECURITY INVOKER: RLS tetap berlaku untuk setiap tabel yang disentuh.

create or replace function apply_order(
  p_business_id uuid,
  p_order jsonb,      -- kolom orders (tanpa id/business_id)
  p_items jsonb,      -- array order_items (tanpa order_id)
  p_payments jsonb,   -- array order_payments (tanpa order_id)
  p_stock jsonb,      -- array stock_movements; ref_id diisi id order
  p_customer jsonb,   -- {id, points_delta, spent_delta} atau null
  p_promo_id uuid     -- promo yang dipakai (used_count + 1) atau null
) returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_tx uuid := (p_order->>'client_tx_id')::uuid;
  v_id uuid;
  v_status text;
  o orders;
begin
  if not is_business_member(p_business_id) then
    raise exception 'Bukan anggota bisnis ini' using errcode = '42501';
  end if;
  o := jsonb_populate_record(null::orders, p_order);

  -- dedup client_tx_id: kunci baris yang sudah ada (mis. open bill dibayar dari 2 perangkat bersamaan)
  select id, status into v_id, v_status from orders
  where business_id = p_business_id and client_tx_id = v_tx
  for update;
  if v_id is not null and v_status <> 'open' then
    return jsonb_build_object('order_id', v_id, 'duplicate', true);
  end if;

  if v_id is null then
    insert into orders (
      business_id, outlet_id, shift_id, client_tx_id, order_type, table_id, customer_id, cashier_id, promo_id, status,
      subtotal, discount_total, service_charge, tax_total, rounding, total, cogs, points_earned, points_redeemed, note, paid_at, created_at
    ) values (
      p_business_id, o.outlet_id, o.shift_id, v_tx, o.order_type, o.table_id, o.customer_id, o.cashier_id, o.promo_id, o.status,
      coalesce(o.subtotal, 0), coalesce(o.discount_total, 0), coalesce(o.service_charge, 0), coalesce(o.tax_total, 0),
      coalesce(o.rounding, 0), coalesce(o.total, 0), coalesce(o.cogs, 0),
      coalesce(o.points_earned, 0), coalesce(o.points_redeemed, 0), o.note, o.paid_at, coalesce(o.created_at, now())
    )
    on conflict (business_id, client_tx_id) do nothing
    returning id into v_id;
    if v_id is null then -- request lain menyimpan client_tx_id yang sama di saat bersamaan
      select id into v_id from orders where business_id = p_business_id and client_tx_id = v_tx;
      return jsonb_build_object('order_id', v_id, 'duplicate', true);
    end if;
  else
    update orders set
      outlet_id = o.outlet_id, shift_id = o.shift_id, order_type = o.order_type, table_id = o.table_id,
      customer_id = o.customer_id, cashier_id = o.cashier_id, promo_id = o.promo_id, status = o.status,
      subtotal = coalesce(o.subtotal, 0), discount_total = coalesce(o.discount_total, 0), service_charge = coalesce(o.service_charge, 0),
      tax_total = coalesce(o.tax_total, 0), rounding = coalesce(o.rounding, 0), total = coalesce(o.total, 0), cogs = coalesce(o.cogs, 0), points_earned = coalesce(o.points_earned, 0),
      points_redeemed = coalesce(o.points_redeemed, 0), note = o.note, paid_at = o.paid_at
    where id = v_id;
    delete from order_items where order_id = v_id;
    delete from order_payments where order_id = v_id;
  end if;

  insert into order_items (business_id, order_id, variant_id, name, qty, unit_price, modifiers, discount, line_total, cost, note)
  select p_business_id, v_id, r.variant_id, r.name, r.qty, r.unit_price, coalesce(r.modifiers, '[]'), coalesce(r.discount, 0), r.line_total, coalesce(r.cost, 0), r.note
  from jsonb_populate_recordset(null::order_items, coalesce(p_items, '[]')) r;

  insert into order_payments (business_id, order_id, method, amount, tendered, change)
  select p_business_id, v_id, r.method, r.amount, r.tendered, r.change
  from jsonb_populate_recordset(null::order_payments, coalesce(p_payments, '[]')) r;

  if o.status = 'paid' then
    insert into stock_movements (business_id, outlet_id, variant_id, ingredient_id, type, qty, ref_id)
    select p_business_id, r.outlet_id, r.variant_id, r.ingredient_id, r.type, r.qty, v_id
    from jsonb_populate_recordset(null::stock_movements, coalesce(p_stock, '[]')) r;

    if p_customer is not null then
      update customers set
        points = greatest(0, points + (p_customer->>'points_delta')::int),
        total_spent = total_spent + (p_customer->>'spent_delta')::bigint
      where id = (p_customer->>'id')::uuid and business_id = p_business_id;
    end if;

    if p_promo_id is not null then
      update promos set used_count = used_count + 1 where id = p_promo_id and business_id = p_business_id;
    end if;
  end if;

  return jsonb_build_object('order_id', v_id, 'duplicate', false);
end $$;

revoke execute on function apply_order(uuid, jsonb, jsonb, jsonb, jsonb, jsonb, uuid) from public;
grant execute on function apply_order(uuid, jsonb, jsonb, jsonb, jsonb, jsonb, uuid) to authenticated;

-- Webhook ditandatangani HMAC-SHA256 (header X-TraceLabs-Signature). Secret dibuat server saat API key dibuat,
-- ditampilkan sekali; baris lama diberi secret acak.
alter table api_keys add column if not exists webhook_secret text;
update api_keys set webhook_secret = 'whsec_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')
where webhook_secret is null;
alter table api_keys alter column webhook_secret set not null;
